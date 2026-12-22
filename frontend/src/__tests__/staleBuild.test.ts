import { afterEach, expect, it, vi } from 'vitest';
import { reloadOnStaleBuild } from '../lib/staleBuild';

afterEach(() => vi.restoreAllMocks());

it('reloads once for a screen file that is gone, and not in a loop or offline', () => {
  const reload = vi.fn();
  reloadOnStaleBuild(reload);
  const fail = () => window.dispatchEvent(new Event('vite:preloadError', { cancelable: true }));

  const online = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  expect(fail()).toBe(true);
  expect(reload).not.toHaveBeenCalled();

  online.mockReturnValue(true);
  expect(fail()).toBe(false);
  expect(fail()).toBe(true); // The error screen shows this time.
  expect(reload).toHaveBeenCalledTimes(1);

  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 61_000);
  expect(fail()).toBe(false);
  expect(reload).toHaveBeenCalledTimes(2);
});
