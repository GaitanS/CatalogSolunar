import { addDays, datePartsInRomania, startOfDayInRomania } from './sunTimes';

export interface WeatherData {
    time: Date;
    temperature: number;
    pressure: number;
    windSpeed: number;
    windDirection: string;
    pressureChange: number | null;
}

type ForecastPoint = {
    time: string;
    data: { instant: { details: Record<string, number> } };
};

const HOUR = 3600000;

export function forecastAt(series: ForecastPoint[], target: Date): WeatherData | null {
    const day = datePartsInRomania(target);
    const start = startOfDayInRomania(day).getTime();
    const end = startOfDayInRomania(addDays(day, 1)).getTime();
    let closest: ForecastPoint | undefined;
    let distance = Infinity;

    for (const point of series) {
        const time = Date.parse(point.time);
        const delta = Math.abs(time - target.getTime());
        if (time >= start && time < end && delta < distance) {
            closest = point;
            distance = delta;
        }
    }
    // Long-range MET forecasts have a six-hour step. Never substitute another day.
    if (!closest || distance > 3 * HOUR) return null;
    const time = new Date(closest.time);
    const { air_temperature, air_pressure_at_sea_level, wind_speed, wind_from_direction } = closest.data.instant.details;
    if (![air_temperature, air_pressure_at_sea_level, wind_speed, wind_from_direction].every(Number.isFinite)) return null;

    const later = series.find(p => Date.parse(p.time) === time.getTime() + 6 * HOUR);
    const pressure = later?.data.instant.details.air_pressure_at_sea_level;
    return {
        time,
        temperature: Math.round(air_temperature),
        pressure: Math.round(air_pressure_at_sea_level),
        windSpeed: Math.round(wind_speed * 3.6),
        windDirection: ['N', 'NE', 'E', 'SE', 'S', 'SV', 'V', 'NV'][Math.round(wind_from_direction / 45) % 8],
        pressureChange: pressure !== undefined && Number.isFinite(pressure)
            ? Math.round((pressure - air_pressure_at_sea_level) * 10) / 10
            : null,
    };
}

export async function getWeatherData(lat: number, lng: number, target: Date): Promise<WeatherData | null> {
    const query = new URLSearchParams({ lat: lat.toFixed(2), lon: lng.toFixed(2) });
    try {
        const response = await fetch(`https://api.met.no/weatherapi/locationforecast/2.0/compact?${query}`, {
            headers: { 'User-Agent': 'CalendarSolunar.ro/1.0 https://calendarsolunar.ro/contact' },
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(2500),
        });
        if (!response.ok) return null;
        const { properties } = await response.json();
        return forecastAt(properties.timeseries, target);
    } catch {
        return null;
    }
}
