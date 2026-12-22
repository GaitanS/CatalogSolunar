import type { DaySolunarData, SolunarPeriod } from './solunar';
import { addDays, datePartsInRomania, startOfDayInRomania } from './sunTimes';

export function clockMinutes(value: string) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return null;
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
}

const MINUTE = 60000;

export interface FishingWindow {
    start: Date;
    end: Date;
    minutes: number;
    type: SolunarPeriod['type'];
}

// Work in elapsed time, splitting at the Romanian clock change. A repeated hour
// can match twice, while a non-existent hour must not inflate the duration.
export function longestWindow(day: DaySolunarData, periods: SolunarPeriod[], from: number, to: number, daylight: boolean, now: Date) {
    const date = datePartsInRomania(day.date);
    const midnight = +startOfDayInRomania(date);
    const tomorrow = +startOfDayInRomania(addDays(date, 1));
    const shift = tomorrow - midnight - 1440 * MINUTE;
    const change = midnight + (shift < 0 ? 180 : 240) * MINUTE;
    const spans = shift === 0 ? [[midnight, tomorrow, midnight]] :
        [[midnight, change, midnight], [change, tomorrow, midnight + shift]];
    let best: FishingWindow | undefined;
    for (const period of periods) {
        let previous: FishingWindow | undefined;
        for (const [left, right, base] of spans) {
            let start = Math.max(left, base + from * MINUTE, +period.start, +now);
            let end = Math.min(right, base + to * MINUTE, +period.end);
            if (daylight) {
                start = Math.max(start, +day.sunrise);
                end = Math.min(end, +day.sunset);
            }
            start = Math.ceil(start / MINUTE) * MINUTE;
            end = Math.floor(end / MINUTE) * MINUTE;
            if (start >= end) continue;
            if (previous && +previous.end === start) start = +previous.start;
            const minutes = (end - start) / MINUTE;
            previous = { start: new Date(start), end: new Date(end), minutes, type: period.type };
            if (!best || minutes > best.minutes || (minutes === best.minutes && start < +best.start)) best = previous;
        }
    }
    return best;
}
