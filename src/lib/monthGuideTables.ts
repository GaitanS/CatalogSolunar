import { formatDayRanges, getMonthHighlights } from './monthHighlights';
import { PHASE_NAMES_RO } from './moonPhases';
import { calculateOverallRating } from './solunar';
import { addDays, datePartsInRomania, daysInMonth, formatClock, middayOf, MONTHS_RO, weekdayRo, type DateParts } from './sunTimes';

function dayScore(day: DateParts): string {
    return `${calculateOverallRating(middayOf(day))}/5`;
}

/** Calendar months are numbered 1-12 in the dated articles, as in DateParts. */
export function guidePhaseTable(year: number, month: number): string {
    const { phaseEvents, excellentDays } = getMonthHighlights(year, month - 1);
    const name = MONTHS_RO[month - 1];
    return [
        '| Fază | Data și ora în România | Scor solunar |',
        '|---|---|---|',
        ...phaseEvents.map(({ date, phase }) => {
            const day = datePartsInRomania(date);
            return `| ${PHASE_NAMES_RO[phase]} | ${weekdayRo(day)}, ${day.d} ${name}, ${formatClock(date)} | ${dayScore(day)} |`;
        }),
        '',
        `**Zile cu scor 5/5:** ${formatDayRanges(excellentDays)} ${name} ${year}.`,
        '',
        'Scorul se referă la întreaga zi. Ora din tabel indică momentul fazei lunare, nu ora unei trăsături.',
    ].join('\n');
}

export function guideWeekendTable(year: number, month: number): string {
    const rows = ['| Sâmbătă | Duminică |', '|---|---|'];
    const cell = (day: DateParts) => `${day.d} ${MONTHS_RO[day.m - 1]}: ${dayScore(day)}`;
    // Include the Sunday of a weekend that starts on the last day of the month.
    for (let d = 1; d <= daysInMonth(year, month); d++) {
        const day = { y: year, m: month, d };
        if (middayOf(day).getUTCDay() === 6) {
            rows.push(`| ${cell(day)} | ${cell(addDays(day, 1))} |`);
        }
    }
    return rows.join('\n');
}
