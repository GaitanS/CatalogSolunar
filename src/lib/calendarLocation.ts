export interface LocationParams {
    lat?: string;
    lng?: string;
    loc?: string;
}

export function calendarLocation(params: LocationParams) {
    const lat = Number(params.lat);
    const lng = Number(params.lng);
    if (!params.lat || !params.lng || !Number.isFinite(lat) || !Number.isFinite(lng)
        || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
        return { lat: 44.4268, lng: 26.1025, locationName: 'București', locationQuery: '' };
    }

    const locationName = (typeof params.loc === 'string' && params.loc.trim().slice(0, 60)) || 'Locație selectată';
    const locationQuery = new URLSearchParams({ lat: String(lat), lng: String(lng), loc: locationName }).toString();
    return { lat, lng, locationName, locationQuery };
}
