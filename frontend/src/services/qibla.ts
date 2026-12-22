const KAABA = { latitude: 21.4225, longitude: 39.8262 };
const EARTH_RADIUS_KM = 6371;
const rad = (degrees: number) => (degrees * Math.PI) / 180;
const deg = (radians: number) => (radians * 180) / Math.PI;

export interface Qibla {
  /** Degrees clockwise from true north. */
  bearing: number;
  compassPoint: string;
  distanceKm: number;
}

const POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/** Great-circle bearing and distance from a place to the Kaaba. */
export function qiblaFrom(latitude: number, longitude: number): Qibla {
  const from = rad(latitude);
  const to = rad(KAABA.latitude);
  const dLng = rad(KAABA.longitude - longitude);
  const y = Math.sin(dLng) * Math.cos(to);
  const x = Math.cos(from) * Math.sin(to) - Math.sin(from) * Math.cos(to) * Math.cos(dLng);
  const bearing = (deg(Math.atan2(y, x)) + 360) % 360;

  const a = Math.sin((to - from) / 2) ** 2 + Math.cos(from) * Math.cos(to) * Math.sin(dLng / 2) ** 2;
  return {
    bearing,
    compassPoint: POINTS[Math.round(bearing / 22.5) % 16],
    distanceKm: EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  };
}

/** Smallest signed turn from one heading to another, -180 to 180. */
export function turnTo(heading: number, bearing: number): number {
  return ((bearing - heading + 540) % 360) - 180;
}
