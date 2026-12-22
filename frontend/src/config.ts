/** The backend API root. Accepts values without https:// or the /api suffix. */
function resolveApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, '');
  if (!raw) {
    if (import.meta.env.PROD) console.warn('[Imanify] VITE_API_BASE_URL is not set, so the API is expected at /api on this site.');
    // In development, Vite forwards /api to the local backend.
    return '/api';
  }
  const url = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return url.endsWith('/api') ? url : `${url}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();
export const REPOSITORY_URL = 'https://github.com/Temkin236/Imanify';
export const MAINTAINER = { name: 'Temkin Abdulmelik', handle: '@Temkin236', url: 'https://github.com/Temkin236' };
