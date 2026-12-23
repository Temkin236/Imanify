import { describe, expect, it } from 'vitest';
import { isFreshEmailSession } from '../controllers/authController.js';

const NOW = Date.UTC(2026, 0, 1);
const token = (method: string, minutesAgo: number) =>
  `x.${Buffer.from(JSON.stringify({ amr: [{ method, timestamp: NOW / 1000 - minutesAgo * 60 }] })).toString('base64url')}.x`;

describe('isFreshEmailSession', () => {
  it('accepts a recent emailed link only', () => {
    expect(isFreshEmailSession(token('otp', 5), NOW)).toBe(true);
    expect(isFreshEmailSession(token('recovery', 5), NOW)).toBe(true);
    expect(isFreshEmailSession(token('otp', 61), NOW)).toBe(false);
    expect(isFreshEmailSession(token('password', 1), NOW)).toBe(false);
    expect(isFreshEmailSession('not-a-token', NOW)).toBe(false);
  });
});
