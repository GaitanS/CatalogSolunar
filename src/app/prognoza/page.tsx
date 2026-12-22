import type { Metadata } from 'next';
import { calendarLocation, type LocationParams } from '@/lib/calendarLocation';
import { getForecastData, getMoonPhaseName, formatTime, getMoonage } from '@/lib/solunar';
import { addDays, middayOf, todayInRomania } from '@/lib/sunTimes';
import { clockMinutes, longestWindow } from '@/lib/fishingPlanner';
import MiniMoon from '@/components/MiniMoon';
import CityPickerPill from '@/components/CityPickerPill';
import Breadcrumbs from '@/components/Breadcrumbs';

export async function generateMetadata(): Promise<Metadata> {
    const dateStr = new Date().toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', timeZone: 'Europe/Bucharest' });
    return {
        title: { absolute: `Prognoză Pescuit 14 Zile de la ${dateStr} - Solunar pe Ore` },
        description: 'Compară orele tale libere cu perioadele solunare din următoarele 14 zile. Filtrează după weekend sau lumina zilei și vezi câte minute ai la dispoziție.',
        alternates: { canonical: 'https://calendarsolunar.ro/prognoza' },
        openGraph: {
            type: 'website',
            title: 'Prognoză Pescuit 14 Zile - Solunar pe Ore',
            description: 'Cea mai bună fereastră de pescuit pentru fiecare din următoarele 14 zile.',
            url: 'https://calendarsolunar.ro/prognoza',
        },
    };
}

type Filters = LocationParams & { de?: string; pana?: string; lumina?: string; weekend?: string };

export default async function PrognozaPage({ searchParams }: { searchParams: Promise<Filters> }) {
    const params = await searchParams;
    const { lat, lng, locationName, locationQuery } = calendarLocation(params);
    const start = params.de ?? '06:00';
    const end = params.pana ?? '20:00';
    const from = clockMinutes(start);
    const to = clockMinutes(end);
    const daylight = params.lumina === '1';
    const weekend = params.weekend === '1';
    const now = new Date();
    const today = todayInRomania(now);
    // Include neighbouring dates for periods straddling midnight.
    const allDays = getForecastData(middayOf(addDays(today, -1)), 16, lat, lng);
    const invalid = from === null || to === null || from >= to;
    const days = allDays.slice(1, -1).map((day, offset) => {
        const periods = allDays.slice(offset, offset + 3).flatMap(d => [...d.majorPeriods, ...d.minorPeriods]);
        const match = invalid ? undefined : longestWindow(day, periods, from, to, daylight, now);
        const label = day.date.toLocaleDateString('ro-RO', { timeZone: 'Europe/Bucharest', weekday: 'short', day: 'numeric', month: 'short' });
        return { day, offset, match, label };
    }).filter(({ day }) => !weekend || [0, 6].includes(day.date.getUTCDay()));
    const matches = days.filter(d => d.match);
    const best = matches.sort((a, b) => b.match!.minutes - a.match!.minutes
        || b.day.overallRating - a.day.overallRating || a.offset - b.offset)[0];
    const reset = locationQuery ? `/prognoza?${locationQuery}` : '/prognoza';
    const timeClass = 'mt-1 block w-full min-w-0 rounded-lg border border-white/20 bg-white/5 px-2 py-2 text-base text-white [color-scheme:dark]';

    return (
        <div className="relative pb-20 pt-4 md:pt-8">
            <Breadcrumbs items={[{ label: 'Acasă', href: '/' }, { label: 'Prognoză 14 zile' }]} />
            <div className="container-custom relative z-10 px-4">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-bold text-white md:text-4xl">Prognoză <span className="text-moon">14 zile</span></h1>
                        <p className="mt-2 break-words text-sm text-slate-300">{locationName} · ora României</p>
                    </div>
                    <CityPickerPill />
                </div>
                <div className="grid items-start gap-6 lg:grid-cols-[350px_1fr] lg:gap-10">
                    <div>
                        <form action="/prognoza" method="get" className="space-y-4 rounded-lg border border-white/10 bg-night-900/80 p-4 text-sm">
                            {locationQuery && <>
                                <input type="hidden" name="lat" value={lat} />
                                <input type="hidden" name="lng" value={lng} />
                                <input type="hidden" name="loc" value={locationName} />
                            </>}
                            <fieldset>
                                <legend className="mb-3 text-lg font-bold text-white">Când poți pescui?</legend>
                                <div className="grid grid-cols-2 gap-3">
                                    <label className="min-w-0">De la<input type="time" required name="de" defaultValue={start} className={timeClass} /></label>
                                    <label className="min-w-0">Până la<input type="time" required name="pana" defaultValue={end} className={timeClass} /></label>
                                </div>
                            </fieldset>
                            <label className="flex items-center gap-2"><input className="h-4 w-4 accent-amber-300" type="checkbox" name="lumina" value="1" defaultChecked={daylight} />Doar între răsărit și apus</label>
                            <label className="flex items-center gap-2"><input className="h-4 w-4 accent-amber-300" type="checkbox" name="weekend" value="1" defaultChecked={weekend} />Doar în weekend</label>
                            <div className="flex flex-wrap items-center gap-4">
                                <button className="rounded-lg bg-moon px-4 py-3 font-bold text-night-950" type="submit">Compară zilele</button>
                                <a href={reset} className="text-slate-300 underline">Resetează</a>
                            </div>
                        </form>
                        <p className="mt-4 text-sm leading-relaxed text-slate-300">
                            Pentru fiecare zi apare cea mai lungă suprapunere cu o perioadă majoră sau minoră. Azi se iau în calcul doar minutele rămase după {formatTime(now)}.
                            La durate egale între zile, au prioritate scorul mai mare și apoi data mai apropiată.
                        </p>
                        <a className="mt-3 inline-block text-sm text-moon" href="/despre#metodologie">Ce înseamnă scorul solunar?</a>
                    </div>
                    <section>
                        {invalid ? (
                            <p role="alert" className="text-amber-200">Alege două ore în aceeași zi, cu ora de final după ora de început.</p>
                        ) : (
                            <>
                                <h2 className="mb-2 text-lg font-bold text-white">{matches.length} din {days.length} zile cu interval disponibil</h2>
                                <p className="mb-4 text-sm text-moon">
                                    {best?.match ? `Cel mai lung interval: ${best.label}, ${formatTime(best.match.start)}–${formatTime(best.match.end)} (${best.match.minutes} min)`
                                        : 'Niciun interval solunar nu se suprapune cu programul ales. Încearcă un interval mai larg.'}
                                </p>
                                {days.map(({ day, offset, match, label }) => (
                                    <a key={offset} href={`/?d=${offset}${locationQuery ? '&' + locationQuery : ''}`}
                                        className={`flex flex-wrap items-center gap-3 border-t border-white/10 py-4 hover:bg-white/5 ${best?.offset === offset ? 'bg-amber-200/5' : ''}`}>
                                        <MiniMoon fraction={day.moonIllumination / 100} phaseValue={getMoonage(day.date) / 29.53058867} size={32} />
                                        <div className="min-w-[7rem] flex-1">
                                            <p className="font-semibold capitalize text-white">{label}</p>
                                            <p className="text-xs text-slate-400">{getMoonPhaseName(day.moonPhase)} · {day.moonIllumination}%</p>
                                        </div>
                                        <div className="text-sm tabular-nums">
                                            {match ? <>
                                                <p className="font-semibold text-white">{formatTime(match.start)}–{formatTime(match.end)}</p>
                                                <p className="text-xs text-slate-300">{match.type === 'major' ? 'Major' : 'Minor'} · {match.minutes} min</p>
                                            </> : <span className="text-xs text-slate-400">Fără suprapunere</span>}
                                        </div>
                                        <span className="text-sm font-bold text-moon">{day.overallRating}/5</span>
                                    </a>
                                ))}
                            </>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
