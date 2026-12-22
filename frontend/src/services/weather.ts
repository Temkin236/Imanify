import type { Place } from '../types';

export interface Weather {
  temperature: number;
  code: number;
  isDay: boolean;
}

/** Current weather from Open-Meteo. The caller hides the widget when this fails. */
export async function fetchWeather(place: Place, signal: AbortSignal): Promise<Weather> {
  const query = new URLSearchParams({
    latitude: String(place.latitude), longitude: String(place.longitude), current: 'temperature_2m,weather_code,is_day'
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal });
  if (!response.ok) throw new Error(`Weather service answered ${response.status}`);
  const { current } = (await response.json()) as {
    current: { temperature_2m: number; weather_code: number; is_day: number };
  };
  return { temperature: Math.round(current.temperature_2m), code: current.weather_code, isDay: current.is_day === 1 };
}
