import { NextFunction, Response } from 'express';
import { getUserDataStore, PRAYER_NAMES, PrayerDay, UserState } from '../services/userData/index.js';
import { CustomRequest } from '../types.js';
import { AppError } from '../utils/errors.js';
import { calculateStreakStatus } from '../utils/streakHelper.js';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_RANGE_DAYS = 400;

type Handler = (req: CustomRequest) => Promise<unknown>;

/** Sends the handler's result as JSON that no shared cache may keep. */
const respond = (handler: Handler) => async (req: CustomRequest, res: Response, next: NextFunction) => {
  try {
    const data = await handler(req);
    res.set('Cache-Control', 'no-store');
    res.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error) {
    next(error);
  }
};

function readDate(value: unknown, name: string): string {
  if (typeof value !== 'string' || !ISO_DATE.test(value) || Number.isNaN(Date.parse(value))) {
    throw new AppError(`${name} must be a date in YYYY-MM-DD format`, 400);
  }
  return value;
}

function readVerse(req: CustomRequest): { surah: number; ayah: number } {
  const surah = Number(req.params.surah);
  const ayah = Number(req.params.ayah);
  if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1 || ayah > 286) {
    throw new AppError('A valid surah and ayah are required', 400);
  }
  return { surah, ayah };
}

export const getProfile = respond((req) => getUserDataStore(req).getProfile());

export const postActivity = respond(async (req) => {
  const store = getUserDataStore(req);
  const profile = await store.getProfile();
  // A new account starts at 0 with today's date, so its first visit begins the streak.
  const status = calculateStreakStatus(
    profile.streak,
    profile.streak === 0 ? null : profile.lastActiveDate,
    new Date(),
    profile.achievements
  );
  const achievements = [...profile.achievements, ...status.newAchievements];
  await store.saveActivity({
    streak: status.currentStreak,
    achievements,
    lastActiveDate: new Date().toISOString()
  });
  return { updated: true, streak: status.currentStreak, achievements };
});

export const getPrayers = respond((req) => {
  const from = readDate(req.query.from, 'from');
  const to = readDate(req.query.to, 'to');
  const days = (Date.parse(to) - Date.parse(from)) / 86_400_000;
  if (days < 0 || days > MAX_RANGE_DAYS) throw new AppError('Invalid date range', 400);
  return getUserDataStore(req).listPrayers(from, to);
});

export const putPrayers = respond((req) => {
  const day = { date: readDate(req.params.date, 'date') } as PrayerDay;
  for (const name of PRAYER_NAMES) {
    const value = (req.body ?? {})[name];
    if (typeof value !== 'boolean') throw new AppError(`${name} must be true or false`, 400);
    day[name] = value;
  }
  return getUserDataStore(req).savePrayers(day);
});

export const getBookmarks = respond((req) => getUserDataStore(req).listBookmarks());

export const putBookmark = respond((req) => {
  const { surah, ayah } = readVerse(req);
  const note = (req.body ?? {}).note ?? null;
  if (note !== null && (typeof note !== 'string' || note.length > 2000)) {
    throw new AppError('Note must be text of at most 2000 characters', 400);
  }
  return getUserDataStore(req).saveBookmark(surah, ayah, note?.trim() || null);
});

export const deleteBookmark = respond(async (req) => {
  const { surah, ayah } = readVerse(req);
  await getUserDataStore(req).deleteBookmark(surah, ayah);
  return { deleted: true };
});

/** Settings that follow the account. The place and permissions stay on the device. */
const SETTINGS: Record<string, (value: unknown) => boolean> = {
  language: (v) => ['en', 'am', 'ar'].includes(v as string),
  translation: (v) => ['en', 'am', 'both', 'none'].includes(v as string),
  method: (v) => [1, 2, 3, 4, 5].includes(v as number),
  school: (v) => v === 'standard' || v === 'hanafi',
  theme: (v) => v === 'dark' || v === 'light',
  hour12: (v) => typeof v === 'boolean',
  ramadanTools: (v) => typeof v === 'boolean',
  reduceMotion: (v) => typeof v === 'boolean',
  hijriAdjust: (v) => [-2, -1, 0, 1, 2].includes(v as number),
  textScale: (v) => typeof v === 'number' && v >= 1 && v <= 2,
  quranScale: (v) => typeof v === 'number' && v >= 0.5 && v <= 3
};

export const getState = respond((req) => getUserDataStore(req).getState());

export const putState = respond(async (req) => {
  const { quranProgress, settings } = (req.body ?? {}) as Record<string, any>;
  const change: Partial<UserState> = {};
  if (quranProgress !== undefined) {
    const { surah, ayah, at } = quranProgress ?? {};
    const valid = Number.isInteger(surah) && surah >= 1 && surah <= 114 && Number.isInteger(ayah) && ayah >= 1 && ayah <= 286
      && typeof at === 'string' && at.length <= 40 && !Number.isNaN(Date.parse(at));
    if (!valid) throw new AppError('Invalid reading place', 400);
    change.quranProgress = { surah, ayah, at };
  }
  if (settings !== undefined) {
    if (typeof settings !== 'object' || settings === null || Array.isArray(settings)) throw new AppError('Invalid settings', 400);
    for (const [name, value] of Object.entries(settings)) {
      if (!Object.keys(SETTINGS).includes(name) || !SETTINGS[name](value)) throw new AppError('Invalid settings', 400);
    }
    change.settings = settings;
  }
  if (Object.keys(change).length === 0) throw new AppError('Nothing to save', 400);
  await getUserDataStore(req).saveState(change);
  return { saved: true };
});

export const getExport = respond(async (req) => ({
  exportedAt: new Date().toISOString(),
  ...(await getUserDataStore(req).exportAll())
}));
