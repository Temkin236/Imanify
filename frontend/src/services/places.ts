import { CITIES } from '../data/cities';
import type { Place } from '../types';

export type LocationProblem = 'unsupported' | 'denied' | 'unavailable';

const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** The device's own position. Rejects with a LocationProblem. */
export function locate(label: string): Promise<Place> {
  return new Promise((resolve, reject: (problem: LocationProblem) => void) => {
    if (!navigator.geolocation) return reject('unsupported');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        name: label,
        // About 100 m. Prayer times need no more, so nothing finer is stored or sent.
        latitude: Number(coords.latitude.toFixed(3)),
        longitude: Number(coords.longitude.toFixed(3)),
        timeZone: deviceZone(),
        source: 'gps'
      }),
      (error) => reject(error.code === error.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { timeout: 12_000, maximumAge: 300_000 }
    );
  });
}

interface GeocodingResult {
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export function matchCities(query: string): Place[] {
  const text = query.trim().toLowerCase();
  return CITIES.filter((city) => city.name.toLowerCase().includes(text));
}

/** Looks up any city in the world through Open-Meteo's free geocoding service. */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: query, count: '8' })}`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Place search answered ${response.status}`);
  const { results = [] } = (await response.json()) as { results?: GeocodingResult[] };
  return results.map((r) => ({
    name: [r.name, r.admin1 !== r.name && r.admin1, r.country].filter(Boolean).join(', '),
    latitude: r.latitude,
    longitude: r.longitude,
    timeZone: r.timezone,
    source: 'city'
  }));
}
