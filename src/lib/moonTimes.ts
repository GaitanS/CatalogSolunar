/**
 * Trecerile Lunii la meridian, deasupra locului (upper) si sub orizont (lower), plus
 * rasaritul si apusul ei. Perioadele majore sunt centrate pe treceri, cele minore pe
 * rasarit si apus.
 *
 * Pozitia Lunii vine din termenii principali ai seriei din Meeus, "Astronomical
 * Algorithms", cap. 47. scripts/check-moon-times.mjs compara orele cu timeanddate.com.
 *
 * Intre o trecere de sus si urmatoarea de jos trec in medie 12 h 25 min, nu 12 h,
 * iar de doua ori pe lunatie o zi are o singura trecere. Nu deduce una din cealalta.
 */

export type TransitKind = 'upper' | 'lower';

export interface MoonTransit {
    kind: TransitKind;
    time: Date;
}

const RAD = Math.PI / 180;
const DELTA_T_SECONDS = 69; // TT - UT in 2026
/** Average speed of the Moon's hour angle, degrees per ms (one turn in 24 h 50.5 min). */
const HOUR_ANGLE_SPEED = 360 / (24.8412 * 3600000);

// [D, M, M', F, coefficient in 1e-6 degrees]
type Term = readonly [number, number, number, number, number];

const LONGITUDE_TERMS: readonly Term[] = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
];

const LATITUDE_TERMS: readonly Term[] = [
    [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
    [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
    [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
    [2, 0, 1, 1, 4200],
];

// Same arguments, cosine series, coefficient in metres.
const DISTANCE_TERMS: readonly Term[] = [
    [0, 0, 1, 0, -20905355], [2, 0, -1, 0, -3699111], [2, 0, 0, 0, -2955968], [0, 0, 2, 0, -569925],
    [2, 0, -2, 0, 246158], [2, -1, 0, 0, -204586], [2, 0, 1, 0, -170733], [2, -1, -1, 0, -152138],
    [0, 1, -1, 0, -129620], [1, 0, 0, 0, 108743], [0, 1, 1, 0, 104755],
];
const MEAN_DISTANCE_KM = 385000.56;
const EARTH_RADIUS_KM = 6378.14;

const mod360 = (deg: number) => ((deg % 360) + 360) % 360;

interface MoonPosition {
    /** Degrees, 0-360: 0 = upper transit, 180 = lower transit. */
    hourAngle: number;
    /** Radians. */
    declination: number;
    /** Equatorial horizontal parallax, radians. */
    parallax: number;
}

function moonPosition(time: number, lng: number): MoonPosition {
    const jd = time / 86400000 + 2440587.5;
    const T = (jd + DELTA_T_SECONDS / 86400 - 2451545) / 36525;
    const D = 297.8501921 + 445267.1114034 * T;
    const M = 357.5291092 + 35999.0502909 * T;
    const Mp = 134.9633964 + 477198.8675055 * T;
    const F = 93.272095 + 483202.0175233 * T;
    const E = 1 - 0.002516 * T;

    const sum = (terms: readonly Term[], fn: (x: number) => number) => terms.reduce(
        (total, [d, m, mp, f, c]) => total + c * (m ? E : 1) * fn((d * D + m * M + mp * Mp + f * F) * RAD), 0);

    const lon = (218.3164477 + 481267.88123421 * T + sum(LONGITUDE_TERMS, Math.sin) / 1e6) * RAD;
    const lat = sum(LATITUDE_TERMS, Math.sin) / 1e6 * RAD;
    const distance = MEAN_DISTANCE_KM + sum(DISTANCE_TERMS, Math.cos) / 1000;
    const obliquity = (23.4392911 - 0.0130042 * T) * RAD;
    const ra = Math.atan2(Math.sin(lon) * Math.cos(obliquity) - Math.tan(lat) * Math.sin(obliquity), Math.cos(lon)) / RAD;
    const siderealTime = 280.46061837 + 360.98564736629 * (jd - 2451545);
    return {
        hourAngle: mod360(siderealTime + lng - ra),
        declination: Math.asin(Math.sin(lat) * Math.cos(obliquity) + Math.cos(lat) * Math.sin(obliquity) * Math.sin(lon)),
        parallax: Math.asin(EARTH_RADIUS_KM / distance),
    };
}

/** First time at or after `from` when the hour angle reaches `target`. */
function nextPassage(from: number, lng: number, target: number): number {
    let time = from + mod360(target - moonPosition(from, lng).hourAngle) / HOUR_ANGLE_SPEED;
    for (let i = 0; i < 4; i++) {
        const left = mod360(target - moonPosition(time, lng).hourAngle + 180) - 180;
        time += left / HOUR_ANGLE_SPEED;
    }
    return time;
}

/** Meridian passages in [start, end), upper ones first, each kind in clock order. */
export function moonTransitsBetween(start: number, end: number, lng: number): MoonTransit[] {
    const transits: MoonTransit[] = [];
    for (const [kind, target] of [['upper', 0], ['lower', 180]] as const) {
        // An hour past a transit is enough to look for the next one of its kind.
        for (let t = nextPassage(start, lng, target); t < end; t = nextPassage(t + 3600000, lng, target)) {
            transits.push({ kind, time: new Date(t) });
        }
    }
    return transits;
}

/**
 * How far the Moon's upper edge is above the horizon, in radians. The horizon sits where the
 * centre has a geocentric altitude of 0.7275 x parallax - 34' (Meeus ch. 15): parallax,
 * the Moon's radius and atmospheric refraction.
 */
function heightAboveHorizon(time: number, lat: number, lng: number): number {
    const { hourAngle, declination, parallax } = moonPosition(time, lng);
    const altitude = Math.asin(Math.sin(lat * RAD) * Math.sin(declination)
        + Math.cos(lat * RAD) * Math.cos(declination) * Math.cos(hourAngle * RAD));
    return altitude - (0.7275 * parallax - 34 / 60 * RAD);
}

/** First moonrise and first moonset in [start, end). Either is null on about one day per lunation. */
export function moonRiseSetBetween(start: number, end: number, lat: number, lng: number): { rise: Date | null; set: Date | null } {
    const result: { rise: Date | null; set: Date | null } = { rise: null, set: null };
    const step = 3600000;

    let before = heightAboveHorizon(start, lat, lng);
    for (let from = start; from < end && !(result.rise && result.set); from += step) {
        const to = Math.min(from + step, end);
        const after = heightAboveHorizon(to, lat, lng);
        if ((before < 0) !== (after < 0)) {
            // Halve the hour until the crossing is known to the second.
            let lo = from;
            let hi = to;
            while (hi - lo > 1000) {
                const mid = (lo + hi) / 2;
                if ((heightAboveHorizon(mid, lat, lng) < 0) === (before < 0)) lo = mid;
                else hi = mid;
            }
            result[before < 0 ? 'rise' : 'set'] ??= new Date(lo);
        }
        before = after;
    }
    return result;
}
