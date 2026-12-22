import { X } from 'lucide-react';
import { useInstall } from '../hooks/useInstall';
import { useI18n } from '../i18n';
import { useStored } from '../lib/storage';
import { InstallButton } from './InstallButton';
import { IconButton } from './ui';

/** Shown once, and only when the browser offers installation. Closing it is final. */
export function InstallCard() {
  const { t } = useI18n();
  const { state } = useInstall();
  const [dismissed, setDismissed] = useStored('installDismissed', false);
  if (dismissed || state === 'installed' || state === 'manual') return null;
  return (
    <aside className="card flex flex-wrap items-center gap-3 p-4">
      <p className="min-w-48 flex-1"><span className="font-semibold">{t('install.title')}</span><span className="block text-sm text-muted">{t('install.body')}</span></p>
      <InstallButton />
      <IconButton label={t('common.close')} icon={X} onClick={() => setDismissed(true)} />
    </aside>
  );
}
