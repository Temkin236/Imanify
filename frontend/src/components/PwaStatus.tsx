import { RefreshCw, WifiOff } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { useOnline } from '../hooks/useOnline';
import { useI18n } from '../i18n';
import { Button } from './ui';

const UPDATE_CHECK_MS = 60 * 60 * 1000;
const SWITCH_WAIT_MS = 4000;

export function OfflineBanner() {
  const { t } = useI18n();
  if (useOnline()) return null;
  return (
    <p role="status" className="flex items-center justify-center gap-2 bg-raised px-4 py-2 text-center text-sm font-semibold">
      <WifiOff size={16} className="shrink-0 text-warning" aria-hidden />{t('offline.banner')}
    </p>
  );
}

/** Asks before switching to a new version, so nothing reloads while someone is reading or typing. */
export function UpdatePrompt() {
  const { t } = useI18n();
  const { needRefresh: [ready, setReady], updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (registration) window.setInterval(() => { if (navigator.onLine) registration.update().catch(() => undefined); }, UPDATE_CHECK_MS);
    },
    // Private windows and full disks can refuse it. The app then works as an ordinary website.
    onRegisterError(error) { console.warn('[Imanify] Offline mode is not available:', error); }
  });
  if (!ready) return null;
  const switchVersion = () => {
    // Another tab may have switched already. Then no event comes, and only a reload helps.
    window.setTimeout(() => window.location.reload(), SWITCH_WAIT_MS);
    updateServiceWorker(true).catch(() => window.location.reload());
  };
  return (
    <div role="alert" className="card fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-md flex-wrap items-center gap-3 p-4 lg:bottom-8">
      <p className="min-w-40 flex-1 font-semibold">{t('update.ready')}</p>
      <Button variant="ghost" onClick={() => setReady(false)}>{t('update.later')}</Button>
      <Button onClick={switchVersion}><RefreshCw size={18} aria-hidden />{t('update.reload')}</Button>
    </div>
  );
}
