// Checks src/lib/moonTransit.ts against published upper-transit times. Run: node scripts/check-moon-transits.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const source = readFileSync(new URL('../src/lib/moonTransit.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: 'esnext', target: 'es2022' } });
const { moonTransitsBetween } = await import(`data:text/javascript,${encodeURIComponent(outputText)}`);

// Bucharest, January 2027, from timeanddate.com ("Meridian Passing"). The Moon has no upper transit on the 22nd.
const BUCHAREST_LNG = 26.1025;
const published = ('07:07 07:53 08:40 09:30 10:21 11:12 12:02 12:51 13:37 14:21 15:04 15:45 16:26 17:08 17:53 18:42 '
    + '19:36 20:36 21:41 22:47 23:53 none 00:54 01:49 02:41 03:29 04:16 05:02 05:48 06:36 07:25').split(' ');

const DAY_MS = 86400000;
let worst = 0;
published.forEach((expected, i) => {
    const start = Date.UTC(2027, 0, i + 1) - 2 * 3600000; // Romanian winter time is UTC+2
    const upper = moonTransitsBetween(start, start + DAY_MS, BUCHAREST_LNG).filter((t) => t.kind === 'upper');
    assert.equal(upper.length, expected === 'none' ? 0 : 1, `${i + 1} January: number of upper transits`);
    if (expected === 'none') return;
    const [h, m] = expected.split(':').map(Number);
    const diff = Math.abs((upper[0].time.getTime() - start) / 60000 - (h * 60 + m));
    worst = Math.max(worst, diff);
    assert.ok(diff < 2, `${i + 1} January: ${diff.toFixed(1)} minutes from ${expected}`);
});

// Day by day, transits alternate every 12.3-12.6 hours, with none lost or repeated at midnight.
const all = [];
for (let day = Date.UTC(2026, 0, 1); day < Date.UTC(2028, 0, 1); day += DAY_MS) {
    all.push(...moonTransitsBetween(day, day + DAY_MS, BUCHAREST_LNG));
}
all.sort((a, b) => a.time - b.time);
for (let i = 1; i < all.length; i++) {
    const hours = (all[i].time - all[i - 1].time) / 3600000;
    assert.ok(hours > 12.2 && hours < 12.7, `${all[i].time.toISOString()}: ${hours.toFixed(2)} h after the previous transit`);
    assert.notEqual(all[i].kind, all[i - 1].kind, all[i].time.toISOString());
}
console.log(`OK: at most ${worst.toFixed(1)} minutes from the published times; ${all.length} transits in 2026-2027.`);
