import type { WeatherData } from '@/lib/weather';
import { formatTime } from '@/lib/solunar';

export default function ConditionsCard({ weather }: { weather: WeatherData | null }) {
    return (
        <section className="card-panel p-5">
            <h2 className="text-sm font-bold text-white">
                Prognoză meteo{weather && ` · ora ${formatTime(weather.time)}`}
            </h2>
            {weather ? (
                <>
                    <dl className="my-4 grid grid-cols-3 gap-2 text-sm">
                        {[
                            ['Aer', `${weather.temperature}°C`],
                            [`Vânt ${weather.windDirection}`, `${weather.windSpeed} km/h`],
                            ['Presiune', `${weather.pressure} hPa`],
                        ].map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-xs text-slate-400">{label}</dt>
                                <dd className="mt-1 font-semibold tabular-nums text-white">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {weather.pressureChange !== null && (
                        <p className="mb-3 text-sm text-slate-300">
                            Variație estimată în 6 ore: {weather.pressureChange > 0 ? '+' : ''}{weather.pressureChange.toLocaleString('ro-RO')} hPa
                        </p>
                    )}
                    <p className="text-xs leading-relaxed text-slate-400">
                        <a className="underline" href="https://www.met.no/en">MET Norway</a>
                        {' · '}<a className="underline" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
                        {' · '}Valori rotunjite, vânt convertit din m/s, variație calculată la nivelul mării.
                    </p>
                </>
            ) : (
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    Nu avem prognoza pentru această zi și locație. Intervalele solunare se calculează separat, din poziția Lunii.
                </p>
            )}
        </section>
    );
}
