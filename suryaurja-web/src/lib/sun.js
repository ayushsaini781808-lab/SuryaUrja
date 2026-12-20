// Solar position from latitude, longitude and date (NOAA-style approximation,
// no refraction). Hours are plant-local clock hours as decimals (13.5 = 13:30).
const R = Math.PI / 180;

export function tzFor(lat, lon) {
    if (lat > 6 && lat < 37 && lon > 68 && lon < 98) return 5.5; // India: IST
    return Math.round(lon / 15);
}

function dayOfYear(d) {
    const start = Date.UTC(d.getFullYear(), 0, 0);
    const now = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((now - start) / 86400000);
}

export function sunModel(lat, lon, date = new Date()) {
    const n = dayOfYear(date);
    const decl = 23.44 * Math.sin(R * (360 / 365) * (284 + n));
    const B = R * (360 / 364) * (n - 81);
    const eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B); // minutes
    const tz = tzFor(lat, lon);
    const shift = (4 * (lon - 15 * tz) + eot) / 60; // solar time = clock + shift
    const sinLat = Math.sin(lat * R), cosLat = Math.cos(lat * R);
    const sinD = Math.sin(decl * R), cosD = Math.cos(decl * R);

    const elevationAt = (clockHour) => {
        const H = 15 * (clockHour + shift - 12) * R;
        return Math.asin(sinLat * sinD + cosLat * cosD * Math.cos(H)) / R;
    };

    const cosH0 = -Math.tan(lat * R) * Math.tan(decl * R);
    let sunrise = null, sunset = null;
    if (cosH0 >= -1 && cosH0 <= 1) {
        const H0 = Math.acos(cosH0) / R / 15;
        sunrise = 12 - H0 - shift;
        sunset = 12 + H0 - shift;
    }
    return { sunrise, sunset, elevationAt, maxElevation: elevationAt(12 - shift) };
}

export function localHourNow(lat, lon) {
    const now = new Date();
    const h = now.getUTCHours() + now.getUTCMinutes() / 60 + tzFor(lat, lon);
    return ((h % 24) + 24) % 24;
}

export function fmtClock(h) {
    if (h == null || Number.isNaN(h)) return '--:--';
    const m = Math.round(h * 60);
    const hh = Math.floor(m / 60) % 24;
    const mm = m % 60;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}
