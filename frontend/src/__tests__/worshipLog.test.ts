import { describe, expect, it } from 'vitest';
import { hijriMonthStart, nextHijri, toHijri } from '../services/hijri';
import {
  charityTotals, currentNight, EMPTY_LOG, fastAdvice, fastClock, nextPlace, numberToPlace, placeToNumber, planEnd, setFast,
  TOTAL_AYAHS, updateNight
} from '../services/worshipLog';
import { addDays } from '../lib/dates';

const times = { fajr: '05:00', sunrise: '06:20', dhuhr: '12:10', asr: '15:30', maghrib: '18:00', isha: '19:15' };
const at = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 3600 + m * 60; };

describe('fasting', () => {
  it('follows the clock from Fajr to Maghrib', () => {
    expect(fastClock(times, at('04:00'))).toEqual({ phase: 'before', percent: 0, left: 3600 });
    expect(fastClock(times, at('11:30'))).toEqual({ phase: 'during', percent: 50, left: at('06:30') });
    expect(fastClock(times, at('18:00'))).toEqual({ phase: 'after', percent: 100, left: 0 });
  });

  it('records a fast only when it is marked, and can take it back', () => {
    const fasting = { ...EMPTY_LOG, fastingOn: '2026-12-22' };
    expect(fasting.fasts).toEqual({});
    const done = setFast(fasting, '2026-12-22', 'fasted');
    expect(done).toMatchObject({ fasts: { '2026-12-22': 'fasted' }, fastingOn: null });
    expect(setFast(done, '2026-12-22', null).fasts).toEqual({});
  });

  it('knows the days on which fasting is forbidden in any year', () => {
    for (const from of ['2026-01-01', '2027-01-01', '2031-01-01']) {
      const fitr = nextHijri(from, 10, 1);
      const adha = nextHijri(from, 12, 10);
      expect(fastAdvice(fitr)).toBe('eid');
      expect(fastAdvice(adha)).toBe('eid');
      for (const n of [1, 2, 3]) expect(fastAdvice(addDays(adha, n))).toBe('tashriq');
      expect(fastAdvice(nextHijri(from, 1, 14))).toBe('white');
      expect(fastAdvice(nextHijri(from, 9, 14))).toBeNull();
    }
  });
});

describe('night prayer', () => {
  it('keeps the evening date until Fajr', () => {
    expect(currentNight('2026-12-22', at('02:00'), times)).toBe('2026-12-21');
    expect(currentNight('2026-12-22', at('05:00'), times)).toBe('2026-12-22');
    expect(currentNight('2026-12-22', at('21:00'), times)).toBe('2026-12-22');
  });

  it('counts every ayah of the Quran once', () => {
    expect(TOTAL_AYAHS).toBe(6236);
    expect(placeToNumber({ surah: 114, ayah: 6 })).toBe(6236);
    for (const n of [1, 7, 8, 293, 294, 6230, 6236]) expect(placeToNumber(numberToPlace(n))).toBe(n);
    expect(numberToPlace(8)).toEqual({ surah: 2, ayah: 1 });
  });

  it('goes on after the last reading, and starts over after the end', () => {
    expect(nextPlace({}, '2026-03-01')).toEqual({ surah: 1, ayah: 1 });
    const nights = { '2026-03-01': { to: { surah: 2, ayah: 141 } }, '2026-03-02': { rakats: 8 } };
    expect(nextPlace(nights, '2026-03-03')).toEqual({ surah: 2, ayah: 142 });
    expect(nextPlace(nights, '2026-03-01')).toEqual({ surah: 1, ayah: 1 });
    expect(nextPlace({ '2026-03-01': { to: { surah: 114, ayah: 6 } } }, '2026-03-02')).toEqual({ surah: 1, ayah: 1 });
  });

  it('plans whole juz, and never past the end', () => {
    expect(planEnd({ surah: 1, ayah: 1 }, 1)).toEqual({ surah: 2, ayah: 141 });
    expect(planEnd({ surah: 2, ayah: 142 }, 2)).toEqual({ surah: 3, ayah: 92 });
    expect(planEnd({ surah: 78, ayah: 1 }, 3)).toEqual({ surah: 114, ayah: 6 });
    let place = { surah: 1, ayah: 1 };
    let nights = 0;
    for (let end = 0; end < TOTAL_AYAHS; nights++) {
      end = placeToNumber(planEnd(place, 1));
      place = numberToPlace(Math.min(end + 1, TOTAL_AYAHS));
    }
    expect(nights).toBe(30);
  });

  it('drops a night when nothing is left in it', () => {
    const one = updateNight(EMPTY_LOG, '2026-03-01', { rakats: 2 });
    expect(one.nights).toEqual({ '2026-03-01': { rakats: 2 } });
    expect(updateNight(one, '2026-03-01', { rakats: 0, deeds: [], reflection: '' }).nights).toEqual({});
  });

  it('puts the evening of day 20 before the 21st of Ramadan', () => {
    const start = nextHijri('2026-12-22', 9, 1);
    expect(hijriMonthStart(start)).toBe(start);
    expect(toHijri(addDays(start, 20))).toMatchObject({ month: 9, day: 21 });
  });
});

it('adds charity per currency only', () => {
  const entry = { date: '2026-12-22', kind: 'sadaqah' as const };
  expect(charityTotals([
    { ...entry, id: '1', amount: 100, currency: 'ETB' }, { ...entry, id: '2', amount: 5, currency: 'USD' },
    { ...entry, id: '3', amount: 50.5, currency: 'ETB' }, { ...entry, id: '4' }
  ])).toEqual([['ETB', 150.5], ['USD', 5]]);
});
