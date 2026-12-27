// Checks src/lib/moonTimes.ts against moonrise, moonset and upper-transit times published
// on timeanddate.com. Run: node scripts/check-moon-times.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/moonTimes.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: 'esnext', target: 'es2022' } });
const { moonTransitsBetween, moonRiseSetBetween } = await import(`data:text/javascript,${encodeURIComponent(outputText)}`);

const HOUR_MS = 3600000;
const DAY_MS = 24 * HOUR_MS;
const TOLERANCE_MINUTES = 2;

// One line per event, one entry per day of the month; "none" = it does not happen on that day.
const months = [
    {
        name: 'Bucharest, January 2027', lat: 44.4268, lng: 26.1025, year: 2027, month: 1, utcOffset: 2,
        rise: '01:54 03:02 04:10 05:15 06:15 07:07 07:51 08:27 08:56 09:20 09:40 09:59 10:16 10:35 10:54 11:18 11:47 12:26 '
            + '13:18 14:24 15:44 17:09 18:34 19:56 21:13 22:27 23:40 none 00:50 02:00 03:06',
        set: '12:10 12:35 13:05 13:41 14:25 15:18 16:17 17:21 18:27 19:32 20:37 21:42 22:48 23:55 none 01:06 02:21 03:39 '
            + '04:56 06:05 07:03 07:47 08:21 08:48 09:11 09:32 09:52 10:13 10:37 11:06 11:40',
        upper: '07:07 07:53 08:40 09:30 10:21 11:12 12:02 12:51 13:37 14:21 15:04 15:45 16:26 17:08 17:53 18:42 19:36 20:36 '
            + '21:41 22:47 23:53 none 00:54 01:49 02:41 03:29 04:16 05:02 05:48 06:36 07:25',
    },
    {
        name: 'Cluj-Napoca, July 2026', lat: 46.7712, lng: 23.6236, year: 2026, month: 7, utcOffset: 3,
        rise: '22:43 23:08 23:28 23:45 none 00:01 00:18 00:35 00:56 01:22 01:58 02:47 03:52 05:11 06:38 08:03 09:25 10:42 '
            + '11:55 13:06 14:17 15:26 16:35 17:40 18:40 19:32 20:13 20:46 21:13 21:34 21:52',
        set: '06:27 07:35 08:45 09:55 11:05 12:15 13:28 14:44 16:04 17:28 18:50 20:03 21:01 21:44 22:15 22:39 22:59 23:16 '
            + '23:33 23:50 none 00:09 00:31 00:59 01:35 02:19 03:14 04:17 05:25 06:35 07:46',
        upper: '02:17 03:06 03:52 04:36 05:19 06:02 06:45 07:31 08:21 09:17 10:18 11:23 12:30 13:36 14:36 15:30 16:20 17:06 '
            + '17:51 18:34 19:18 20:03 20:50 21:39 22:30 23:22 none 00:13 01:02 01:49 02:34',
    },
];

for (const { name, lat, lng, year, month, utcOffset, ...published } of months) {
    const worst = { rise: 0, set: 0, upper: 0 };
    const failures = [];
    for (const [event, times] of Object.entries(published)) {
        const days = times.split(' ');
        assert.equal(days.length, 31, `${name}: ${event} entries`);
        days.forEach((expected, i) => {
            const start = Date.UTC(year, month - 1, i + 1) - utcOffset * HOUR_MS;
            const end = start + DAY_MS;
            const found = event === 'upper'
                ? moonTransitsBetween(start, end, lng).find((t) => t.kind === 'upper')?.time ?? null
                : moonRiseSetBetween(start, end, lat, lng)[event];
            if (expected === 'none' || !found) {
                if (expected !== 'none' || found) failures.push(`${event} on day ${i + 1}: ${found?.toISOString() ?? 'none'}, published ${expected}`);
                return;
            }
            const [h, m] = expected.split(':').map(Number);
            const diff = Math.abs((found.getTime() - start) / 60000 - (h * 60 + m));
            worst[event] = Math.max(worst[event], diff);
            if (diff >= TOLERANCE_MINUTES) failures.push(`${event} on day ${i + 1}: ${diff.toFixed(1)} min from ${expected}`);
        });
    }
    assert.deepEqual(failures, [], name);
    console.log(`OK ${name}: worst difference in minutes`, Object.entries(worst).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));
}

// Day by day over two years, events alternate at plausible intervals, with none lost or repeated at midnight.
function checkSequence(label, eventsOfDay, minHours, maxHours) {
    const all = [];
    for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2028, 0, 1); day += DAY_MS) all.push(...eventsOfDay(day, day + DAY_MS));
    all.sort((a, b) => a.time - b.time);
    for (let i = 1; i < all.length; i++) {
        const hours = (all[i].time - all[i - 1].time) / HOUR_MS;
        assert.ok(hours > minHours && hours < maxHours, `${label} ${all[i].time.toISOString()}: ${hours.toFixed(2)} h after the previous one`);
        assert.notEqual(all[i].kind, all[i - 1].kind, `${label} ${all[i].time.toISOString()}`);
    }
    console.log(`OK ${label}: ${all.length} in 2026-2027`);
}

const [{ lat, lng }] = months;
checkSequence('transits', (start, end) => moonTransitsBetween(start, end, lng), 12.2, 12.7);
checkSequence('moonrises and moonsets', (start, end) => Object.entries(moonRiseSetBetween(start, end, lat, lng))
    .flatMap(([kind, time]) => (time ? [{ kind, time }] : [])), 7, 18);
