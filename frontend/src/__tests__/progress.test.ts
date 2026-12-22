import { beforeEach, describe, expect, it } from 'vitest';
import { AZKAR } from '../data/azkarData';
import { listKeys, readJSON, removeKey, userKey, writeJSON } from '../lib/storage';
import { categoryProgress, countOne, dayStreak, emptyProgress, forToday, resetItems } from '../services/azkar';

const item = AZKAR.find((a) => a.count === 3)!;

describe('azkar counters', () => {
  it('stop at the target and record the day once', () => {
    let progress = emptyProgress();
    for (let i = 0; i < 5; i++) progress = countOne(progress, item);
    expect(progress.counts[item.id]).toBe(3);
    expect(progress.days).toEqual([progress.date]);
    expect(categoryProgress(progress, item.category).done).toBe(1);
    expect(resetItems(progress, [item.id]).counts[item.id]).toBeUndefined();
  });

  it('start again on a new day but keep the history', () => {
    const old = { date: '2026-12-21', counts: { [item.id]: 3 }, days: ['2026-12-21'] };
    expect(forToday(old, '2026-12-22')).toEqual({ date: '2026-12-22', counts: {}, days: ['2026-12-21'] });
  });

  it('keep a streak alive until the day is over', () => {
    expect(dayStreak(['2026-12-20', '2026-12-21'], '2026-12-22')).toBe(2);
    expect(dayStreak(['2026-12-20', '2026-12-21', '2026-12-22'], '2026-12-22')).toBe(3);
    expect(dayStreak(['2026-12-20'], '2026-12-22')).toBe(0);
  });
});

describe('device storage', () => {
  beforeEach(() => localStorage.clear());

  it('keeps accounts apart', () => {
    writeJSON(userKey('a', 'notes'), { x: 1 });
    expect(readJSON(userKey('b', 'notes'), null)).toBeNull();
    expect(listKeys('u:a:')).toEqual(['u:a:notes']);
    removeKey('u:a:notes');
    expect(listKeys('u:')).toEqual([]);
  });

  it('survives damaged data', () => {
    localStorage.setItem('imanify:prefs', '{broken');
    expect(readJSON('prefs', { ok: true })).toEqual({ ok: true });
  });
});
