import { describe, expect, it } from 'vitest';
import { addDays, daysBetween, formatCountdown, formatTime, wallClock } from '../lib/dates';
import { hijriMonthLength, hijriMonthStart, nextHijri, toHijri } from '../services/hijri';
import { datesOn, upcomingDates } from '../services/islamicDates';

describe('calendar days', () => {
  it('moves across months, leap days and years', () => {
    expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween('2026-12-22', '2027-02-08')).toBe(48);
  });

  it('uses the clock of the chosen place, not of the device', () => {
    const now = new Date('2026-12-22T22:30:15Z');
    expect(wallClock(now, 'Africa/Addis_Ababa')).toEqual({ key: '2026-12-23', seconds: 1 * 3600 + 30 * 60 + 15 });
    expect(wallClock(now, 'America/New_York')).toEqual({ key: '2026-12-22', seconds: 17 * 3600 + 30 * 60 + 15 });
  });

  it('formats times and countdowns', () => {
    expect(formatTime('18:05', 'en', false)).toBe('18:05');
    expect(formatTime('18:05', 'en', true)).toMatch(/^6:05\s?pm$/i);
    expect(formatCountdown(3661)).toBe('01:01:01');
    expect(formatCountdown(-5)).toBe('00:00:00');
  });
});

describe('Hijri dates (Umm al-Qura)', () => {
  it.each([
    ['2024-03-11', { day: 1, month: 9, year: 1445 }],
    ['2024-04-10', { day: 1, month: 10, year: 1445 }],
    ['2024-06-16', { day: 10, month: 12, year: 1445 }],
    ['2025-03-01', { day: 1, month: 9, year: 1446 }]
  ])('%s matches the published calendar', (key, expected) => {
    expect(toHijri(key)).toEqual(expected);
  });

  it('applies the local moon-sighting adjustment', () => {
    expect(toHijri('2024-03-11', -1)).toMatchObject({ month: 8 });
    expect(toHijri('2024-03-11', 1)).toEqual({ day: 2, month: 9, year: 1445 });
    expect(nextHijri('2024-01-01', 9, 1, -1)).toBe('2024-03-12');
  });

  it('finds month limits and the next occurrence', () => {
    expect(hijriMonthStart('2024-03-20')).toBe('2024-03-11');
    expect(hijriMonthLength('2024-03-11')).toBe(30);
    expect(nextHijri('2024-03-11', 9, 1)).toBe('2024-03-11');
    expect(nextHijri('2024-03-12', 9, 1)).toBe('2025-03-01');
  });

  it('lists Islamic dates in order and marks the ones Muslims differ on', () => {
    expect(datesOn('2024-06-16').map((d) => d.id)).toEqual(['adha']);
    const upcoming = upcomingDates('2024-03-01', 3);
    expect(upcoming.map((u) => u.event.id)).toEqual(['ramadan', 'lastTen', 'fitr']);
    expect(upcomingDates('2024-01-01', 13).filter((u) => u.event.differs).map((u) => u.event.id).sort())
      .toEqual(['isra', 'mawlid', 'midShaban']);
  });
});
