import type { Place } from '../types';

type Row = [name: string, latitude: number, longitude: number, timeZone: string];

const ROWS: Row[] = [
  ['Addis Ababa, Ethiopia', 9.03, 38.74, 'Africa/Addis_Ababa'],
  ['Adama, Ethiopia', 8.54, 39.27, 'Africa/Addis_Ababa'],
  ['Bahir Dar, Ethiopia', 11.59, 37.39, 'Africa/Addis_Ababa'],
  ['Dessie, Ethiopia', 11.13, 39.63, 'Africa/Addis_Ababa'],
  ['Dire Dawa, Ethiopia', 9.59, 41.87, 'Africa/Addis_Ababa'],
  ['Gondar, Ethiopia', 12.6, 37.47, 'Africa/Addis_Ababa'],
  ['Harar, Ethiopia', 9.31, 42.12, 'Africa/Addis_Ababa'],
  ['Hawassa, Ethiopia', 7.06, 38.48, 'Africa/Addis_Ababa'],
  ['Jigjiga, Ethiopia', 9.35, 42.8, 'Africa/Addis_Ababa'],
  ['Jimma, Ethiopia', 7.67, 36.83, 'Africa/Addis_Ababa'],
  ['Mekelle, Ethiopia', 13.5, 39.48, 'Africa/Addis_Ababa'],
  ['Asmara, Eritrea', 15.33, 38.93, 'Africa/Asmara'],
  ['Djibouti, Djibouti', 11.59, 43.15, 'Africa/Djibouti'],
  ['Hargeisa, Somalia', 9.56, 44.06, 'Africa/Mogadishu'],
  ['Mogadishu, Somalia', 2.04, 45.34, 'Africa/Mogadishu'],
  ['Nairobi, Kenya', -1.29, 36.82, 'Africa/Nairobi'],
  ['Khartoum, Sudan', 15.5, 32.56, 'Africa/Khartoum'],
  ['Makkah, Saudi Arabia', 21.42, 39.83, 'Asia/Riyadh'],
  ['Madinah, Saudi Arabia', 24.47, 39.61, 'Asia/Riyadh'],
  ['Riyadh, Saudi Arabia', 24.71, 46.68, 'Asia/Riyadh'],
  ['Jeddah, Saudi Arabia', 21.49, 39.19, 'Asia/Riyadh'],
  ['Dubai, UAE', 25.2, 55.27, 'Asia/Dubai'],
  ['Doha, Qatar', 25.29, 51.53, 'Asia/Qatar'],
  ['Kuwait City, Kuwait', 29.38, 47.98, 'Asia/Kuwait'],
  ['Cairo, Egypt', 30.04, 31.24, 'Africa/Cairo'],
  ['Jerusalem', 31.78, 35.22, 'Asia/Jerusalem'],
  ['Amman, Jordan', 31.95, 35.93, 'Asia/Amman'],
  ['Istanbul, Türkiye', 41.01, 28.98, 'Europe/Istanbul'],
  ['Lagos, Nigeria', 6.52, 3.38, 'Africa/Lagos'],
  ['Casablanca, Morocco', 33.57, -7.59, 'Africa/Casablanca'],
  ['Cape Town, South Africa', -33.92, 18.42, 'Africa/Johannesburg'],
  ['Karachi, Pakistan', 24.86, 67.0, 'Asia/Karachi'],
  ['Lahore, Pakistan', 31.52, 74.36, 'Asia/Karachi'],
  ['Delhi, India', 28.61, 77.21, 'Asia/Kolkata'],
  ['Dhaka, Bangladesh', 23.81, 90.41, 'Asia/Dhaka'],
  ['Jakarta, Indonesia', -6.21, 106.85, 'Asia/Jakarta'],
  ['Kuala Lumpur, Malaysia', 3.14, 101.69, 'Asia/Kuala_Lumpur'],
  ['London, United Kingdom', 51.51, -0.13, 'Europe/London'],
  ['Paris, France', 48.86, 2.35, 'Europe/Paris'],
  ['Berlin, Germany', 52.52, 13.41, 'Europe/Berlin'],
  ['Stockholm, Sweden', 59.33, 18.07, 'Europe/Stockholm'],
  ['Rome, Italy', 41.9, 12.5, 'Europe/Rome'],
  ['Washington DC, USA', 38.91, -77.04, 'America/New_York'],
  ['New York, USA', 40.71, -74.01, 'America/New_York'],
  ['Minneapolis, USA', 44.98, -93.27, 'America/Chicago'],
  ['Los Angeles, USA', 34.05, -118.24, 'America/Los_Angeles'],
  ['Toronto, Canada', 43.65, -79.38, 'America/Toronto'],
  ['Melbourne, Australia', -37.81, 144.96, 'Australia/Melbourne']
];

export const CITIES: Place[] = ROWS.map(([name, latitude, longitude, timeZone]) => ({
  name, latitude, longitude, timeZone, source: 'city'
}));

/** Used until the person picks a place. The app always labels it as the default. */
export const DEFAULT_PLACE: Place = { ...CITIES[0], source: 'default' };
