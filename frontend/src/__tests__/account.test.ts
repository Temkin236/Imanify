import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settingsToApply } from '../hooks/useAccountSync';
import { parseEmailLink } from '../lib/emailLink';
import { apiStream, saveSession } from '../services/api/client';

describe('links in emails', () => {
  it('open the password form for a recovery link', () => {
    expect(parseEmailLink('#access_token=a&refresh_token=r&type=recovery&expires_in=3600'))
      .toEqual({ kind: 'reset', accessToken: 'a', refreshToken: 'r' });
  });
  it('do not sign anyone in after an email confirmation', () => {
    expect(parseEmailLink('#access_token=a&refresh_token=r&type=signup')).toEqual({ kind: 'confirmed' });
  });
  it('explain an expired link', () => {
    expect(parseEmailLink('#error=access_denied&error_code=otp_expired')).toEqual({ kind: 'expired' });
  });
  it('leave ordinary addresses alone', () => {
    expect(parseEmailLink('')).toBeNull();
    expect(parseEmailLink('#main')).toBeNull();
    expect(parseEmailLink('#type=recovery&access_token=a')).toBeNull();
  });
});

describe('settings that follow the account', () => {
  const account = { language: 'am', theme: 'dark' };
  const here = { language: 'en', theme: 'dark' };
  it('come from the account on a new device', () => {
    expect(settingsToApply(account, here, null)).toEqual(account);
  });
  it('come from the account when nothing changed here', () => {
    expect(settingsToApply(account, here, here)).toEqual(account);
  });
  it('stay as they are when a change made here was not saved yet', () => {
    expect(settingsToApply(account, here, { language: 'ar', theme: 'dark' })).toBeNull();
  });
  it('stay as they are when the account has none, or the same ones', () => {
    expect(settingsToApply(null, here, null)).toBeNull();
    expect(settingsToApply({}, here, null)).toBeNull();
    expect(settingsToApply(here, here, null)).toBeNull();
  });
});

describe('streamed answers', () => {
  const encoder = new TextEncoder();
  const reply = (...chunks: string[]) => {
    const body = new ReadableStream<Uint8Array>({
      start(control) {
        chunks.forEach((c) => control.enqueue(encoder.encode(c)));
        control.close();
      }
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body)));
  };
  const ask = async () => {
    let text = '';
    const result = await apiStream('/chat/stream', {}, (part) => { text += part; }, new AbortController().signal);
    return { text, result };
  };
  beforeEach(() => {
    localStorage.clear();
    saveSession({ token: 't', refreshToken: 'r', expiresAt: null, user: { id: 'u', email: 'a@example.com' } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('join text that arrives in pieces cut at any place', async () => {
    reply('event: text\ndata: {"te', 'xt":"Peace "}\n\nevent: text\ndata: {"text":"ሰላም"}\n', '\nevent: done\ndata: {"provider":"groq"}\n\n');
    await expect(ask()).resolves.toEqual({ text: 'Peace ሰላም', result: { provider: 'groq' } });
  });
  it('fail when the server reports an error', async () => {
    reply('event: text\ndata: {"text":"Half"}\n\nevent: error\ndata: {"message":"The answer was interrupted."}\n\n');
    await expect(ask()).rejects.toMatchObject({ message: 'The answer was interrupted.' });
  });
  it('fail when the connection ends before the answer does', async () => {
    reply('event: text\ndata: {"text":"Half"}\n\n');
    await expect(ask()).rejects.toMatchObject({ status: 502 });
  });
});
