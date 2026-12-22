import { formatTime, type DaySolunarData } from './solunar';

export function getFishingAdvice(day: DaySolunarData): string {
    const periods = [...day.majorPeriods, ...day.minorPeriods];
    for (const [label, time] of [['Răsăritul', day.sunrise], ['Apusul', day.sunset]] as const) {
        const match = periods.find(p => p.start <= time && p.end >= time);
        if (match) {
            const type = match.type === 'major' ? 'major' : 'minor';
            return `${label} de la ${formatTime(time)} cade în intervalul ${type} ${formatTime(match.start)}–${formatTime(match.end)}. Compară în jurnal trăsăturile dinainte și după schimbarea luminii, cu aceeași montură.`;
        }
    }
    return `Niciun interval solunar nu cuprinde răsăritul (${formatTime(day.sunrise)}) sau apusul (${formatTime(day.sunset)}). Poți compara două sesiuni de aceeași durată, una la schimbarea luminii și alta în perioada majoră.`;
}
