const KEY = 'imanify:reloaded-at';
const ONCE_PER_MS = 60_000;

/**
 * After a new version is deployed, an open page still asks for the old files of screens
 * it has not shown yet. A reload fetches the current ones. It happens once a minute at
 * most, so a file that is really missing leads to the error screen and not to a loop.
 */
export function reloadOnStaleBuild(reload = () => window.location.reload()) {
  window.addEventListener('vite:preloadError', (event) => {
    if (!navigator.onLine) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < ONCE_PER_MS) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch {
      return; // Without storage there is no way to notice a loop.
    }
    event.preventDefault();
    reload();
  });
}
