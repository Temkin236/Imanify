import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toSeconds } from '../lib/dates';
import { cachedMonth, calculateDay, fetchMonth, findNextPrayer, skyAt, type DayTimes } from '../services/prayerTimes';
import { qiblaFrom, turnTo } from '../services/qibla';
import type { Place } from '../types';

const ADDIS: Place = { name: 'Addis Ababa', latitude: 9.03, longitude: 38.74, timeZone: 'Africa/Addis_Ababa', source: 'city' };
const DAY: DayTimes = { fajr: '05:17', sunrise: '06:34', dhuhr: '12:23', asr: '15:45', maghrib: '18:13', isha: '19:25' };
const at = toSeconds;

describe('next prayer', () => {
  it('skips sunrise and moves on at the exact time', () => {
    expect(findNextPrayer(DAY, DAY, at('05:16'))).toMatchObject({ name: 'fajr', secondsLeft: 60, tomorrow: false });
    expect(findNextPrayer(DAY, DAY, at('05:17'))?.name).toBe('dhuhr');
  });

  it('turns to tomorrow\'s Fajr after Isha', () => {
    expect(findNextPrayer(DAY, { ...DAY, fajr: '05:18' }, at('23:18')))
      .toMatchObject({ name: 'fajr', time: '05:18', secondsLeft: 6 * 3600, tomorrow: true });
  });

  it('handles an Isha that falls after midnight', () => {
    expect(findNextPrayer({ ...DAY, maghrib: '22:10', isha: '00:20' }, DAY, at('23:20')))
      .toMatchObject({ name: 'isha', secondsLeft: 3600 });
  });
});

describe('the sky on the home screen', () => {
  it('changes at Fajr, sunrise, Maghrib and Isha', () => {
    expect(['05:16', '05:17', '06:34', '18:12', '18:13', '19:25'].map((time) => skyAt(DAY, at(time)))).toEqual(['night', 'dawn', 'day', 'day', 'dusk', 'night']);
  });

  it('stays at dusk until an Isha after midnight', () => {
    const summer = { ...DAY, fajr: '02:40', sunrise: '04:10', maghrib: '22:10', isha: '00:20' };
    expect(['23:59', '00:19', '00:20', '02:40'].map((time) => skyAt(summer, at(time)))).toEqual(['dusk', 'dusk', 'night', 'dawn']);
  });
});

describe('calculated times', () => {
  it('are in order, on the clock of the place', () => {
    const times = Object.values(calculateDay(ADDIS, '2026-12-22', 3, 'standard')).map(toSeconds);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(Math.abs(times[2] - at('12:23'))).toBeLessThanOrEqual(3 * 60);
  });

  it('put Hanafi Asr later', () => {
    expect(calculateDay(ADDIS, '2026-12-22', 3, 'hanafi').asr > calculateDay(ADDIS, '2026-12-22', 3, 'standard').asr).toBe(true);
  });

  it('refuse to invent a time where the sun does not rise', () => {
    const svalbard = { ...ADDIS, latitude: 78.2, longitude: 15.6, timeZone: 'Arctic/Longyearbyen' };
    expect(() => calculateDay(svalbard, '2026-12-22', 3, 'standard')).toThrow();
  });
});

describe('Aladhan month', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());
  const answer = (Fajr: string) => new Response(JSON.stringify({ data: [{
    timings: { Fajr, Sunrise: '06:34 (EAT)', Dhuhr: '12:23 (EAT)', Asr: '15:45 (EAT)', Maghrib: '18:13 (EAT)', Isha: '19:25 (EAT)' },
    date: { gregorian: { date: '01-12-2026' } }, meta: { timezone: 'Africa/Addis_Ababa' }
  }] }));

  it('is read, labelled and saved for offline use', async () => {
    const request = vi.fn().mockResolvedValue(answer('05:17 (EAT)'));
    vi.stubGlobal('fetch', request);
    const month = await fetchMonth(ADDIS, '2026-12', 3, 'hanafi');
    expect(month).toMatchObject({ source: 'service', days: { '2026-12-01': DAY } });
    expect(String(request.mock.calls[0][0])).toContain('/calendar/2026/12?latitude=9.03&longitude=38.74&method=3&school=1');
    expect(cachedMonth(ADDIS, '2026-12', 3, 'hanafi')).toEqual(month);
    expect(cachedMonth(ADDIS, '2026-12', 3, 'standard')).toBeNull();
  });

  it('is rejected when the format is not a time', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer('soon')));
    await expect(fetchMonth(ADDIS, '2026-12', 3, 'standard')).rejects.toThrow();
    expect(cachedMonth(ADDIS, '2026-12', 3, 'standard')).toBeNull();
  });
});

describe('qibla', () => {
  it.each([
    ['London', 51.5074, -0.1278, 119, 'ESE'],
    ['New York', 40.7128, -74.006, 58.5, 'ENE'],
    ['Jakarta', -6.2088, 106.8456, 295.1, 'WNW']
  ])('from %s', (_name, latitude, longitude, bearing, point) => {
    const qibla = qiblaFrom(latitude, longitude);
    expect(Math.abs(qibla.bearing - bearing)).toBeLessThan(0.5);
    expect(qibla.compassPoint).toBe(point);
  });

  it('turns the short way round', () => {
    expect(turnTo(350, 10)).toBe(20);
    expect(turnTo(10, 350)).toBe(-20);
  });
});
