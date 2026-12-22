import { addDays, datePartsInRomania, startOfDayInRomania } from './sunTimes';
import { DaySolunarData, SolunarPeriod } from '@/lib/solunar';

const gauss = (t: number, c: number, sigma: number): number =>
    Math.exp(-((t - c) * (t - c)) / (2 * sigma * sigma));

// A Romanian calendar day can last 23 or 25 hours when daylight saving changes.
export function dayAxis(date: Date) {
    const parts = datePartsInRomania(date);
    const start = +startOfDayInRomania(parts);
    const duration = +startOfDayInRomania(addDays(parts, 1)) - start;
    const fraction = (time: Date) => Math.max(0, Math.min(1, (+time - start) / duration));
    // The clock changes before 06:00, so count back from the next midnight.
    const ticks = [6, 12, 18].map(hour => ({
        label: String(hour).padStart(2, '0'),
        percent: 100 * (1 - (24 - hour) * 3600000 / duration),
    }));
    return { start, duration, fraction, ticks };
}

export function computeBiteCurve(day: DaySolunarData): number[] {
    const { start, duration } = dayAxis(day.date);

    // Follows the day rating: +8 around new/full moon (5/5), -8 around the quarters (1/5).
    const phaseBoost = (day.overallRating - 3) * 4;

    const pts: number[] = [];
    for (let i = 0; i <= duration / 900000; i++) {
        const t = start + i * 900000;
        let s = 16 + phaseBoost;
        for (const p of day.majorPeriods) {
            const c = (p.start.getTime() + p.end.getTime()) / 2;
            s += 46 * gauss(t, c, 4200000);
        }
        for (const p of day.minorPeriods) {
            const c = (p.start.getTime() + p.end.getTime()) / 2;
            s += 24 * gauss(t, c, 2700000);
        }
        s += 14 * gauss(t, day.sunrise.getTime(), 2700000);
        s += 14 * gauss(t, day.sunset.getTime(), 2700000);
        pts.push(Math.max(2, Math.min(100, s)));
    }
    return pts;
}

/** Ora și valoarea vârfului zilei. */
export function getBitePeak(curve: number[], day: DaySolunarData): { time: Date; score: number } {
    let bestI = 0;
    curve.forEach((v, i) => { if (v > curve[bestI]) bestI = i; });
    return { time: new Date(dayAxis(day.date).start + bestI * 900000), score: Math.round(curve[bestI]) };
}

/**
 * Fereastră de aur: perioadă solunară suprapusă (±15 min) cu răsăritul sau apusul soarelui.
 * Coincidența solunar × tranziție de lumină = cele mai productive ferestre.
 */
export function isGoldenPeriod(p: SolunarPeriod, day: DaySolunarData): boolean {
    const pad = 900000;
    for (const s of [day.sunrise, day.sunset]) {
        if (s && s.getTime() >= p.start.getTime() - pad && s.getTime() <= p.end.getTime() + pad) return true;
    }
    return false;
}
