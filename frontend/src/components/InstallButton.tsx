import { useState } from 'react';
import { Download } from 'lucide-react';
import { useInstall } from '../hooks/useInstall';
import { useI18n } from '../i18n';
import { Button, Dialog, IconButton, useFeedback } from './ui';

/** Uses the browser's own prompt when there is one, and explains the menu steps when there is not. */
export function InstallButton({ compact }: { compact?: boolean }) {
  const { t } = useI18n();
  const { toast } = useFeedback();
  const { state, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (state === 'installed') return null;

  const onClick = async () => {
    if (state !== 'ready') return setHelp(true);
    if (await install()) toast(t('install.done'));
  };
  return (
    <>
      {compact
        ? <IconButton label={t('install.action')} icon={Download} onClick={onClick} />
        : <Button variant="secondary" onClick={onClick}><Download size={18} aria-hidden />{t('install.action')}</Button>}
      <Dialog open={help} onClose={() => setHelp(false)} title={t('install.action')}>
        <ol className="list-decimal space-y-2 ps-5">
          {(state === 'ios'
            ? [t('install.ios1'), t('install.ios2'), t('install.ios3')]
            : [t('install.other1'), t('install.other2')]
          ).map((step) => <li key={step}>{step}</li>)}
        </ol>
      </Dialog>
    </>
  );
}
