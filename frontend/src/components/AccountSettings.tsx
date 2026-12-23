import { useState, type FormEvent } from 'react';
import { CircleUser, Download, KeyRound, LogOut, MonitorX, UserX } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18n, type MessageKey } from '../i18n';
import { toKey } from '../lib/dates';
import { listKeys, readJSON, userKey } from '../lib/storage';
import { api, ApiError } from '../services/api';
import { MIN_PASSWORD, PasswordField } from './PasswordField';
import { Button, Dialog, Notice, Section, useFeedback } from './ui';

function problemKey(error: unknown): MessageKey {
  const status = error instanceof ApiError ? error.status : 0;
  if (status === 400) return 'account.weakPassword';
  if (status === 403) return 'account.wrongPassword';
  if (status === 422) return 'auth.samePassword';
  if (status === 429) return 'auth.tooMany';
  return 'auth.unreachable';
}

/** Everything the server has about the person, and everything this device keeps for them. */
async function buildExport(userId: string) {
  const account = await api.exportData();
  const prefix = userKey(userId, '');
  const device = Object.fromEntries(
    listKeys(prefix).map((key) => [key.slice(prefix.length), readJSON<unknown>(key, null)])
      // These are copies of what the server already gave.
      .filter(([name]) => !['bookmarks', 'prayers', 'profile', 'synced'].includes(name as string))
  );
  return { account, device: { ...device, settings: readJSON('prefs', {}) } };
}

export function AccountSettings() {
  const { t } = useI18n();
  const { user, logout, logoutEverywhere } = useAuth();
  const { toast, confirm } = useFeedback();
  const [open, setOpen] = useState<'password' | 'delete' | null>(null);
  const [exporting, setExporting] = useState(false);

  const download = async () => {
    setExporting(true);
    try {
      const file = new Blob([JSON.stringify(await buildExport(user.id), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = Object.assign(document.createElement('a'), { href: url, download: `imanify-data-${toKey(new Date())}.json` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      toast(t('account.exported'));
    } catch {
      toast(t('account.exportFailed'), 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Section title={t('account.title')} icon={CircleUser} tone="rose">
      <p className="mb-3 text-muted">{t('account.signedInAs')} <bdi className="font-semibold text-ink">{user.email}</bdi></p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => setOpen('password')}><KeyRound size={18} aria-hidden />{t('account.changePassword')}</Button>
        <Button variant="secondary" busy={exporting} onClick={() => void download()}><Download size={18} aria-hidden />{t('account.export')}</Button>
        <Button variant="secondary" onClick={async () => {
          if (await confirm({ title: t('auth.logout'), message: t('auth.logoutConfirm'), action: t('auth.logout') })) await logout();
        }}><LogOut size={18} aria-hidden />{t('auth.logout')}</Button>
        <Button variant="secondary" onClick={async () => {
          if (!(await confirm({ title: t('account.logoutAll'), message: t('account.logoutAllConfirm'), action: t('account.logoutAll') }))) return;
          await logoutEverywhere().catch(() => toast(t('account.logoutAllFailed'), 'error'));
        }}><MonitorX size={18} aria-hidden />{t('account.logoutAll')}</Button>
      </div>
      <p className="mt-3 text-sm text-muted">{t('account.exportNote')}</p>
      <div className="mt-4 border-t border-line pt-4">
        <Button variant="danger" onClick={() => setOpen('delete')}><UserX size={18} aria-hidden />{t('account.delete')}</Button>
      </div>
      {open === 'password' && <ChangePassword onClose={() => setOpen(null)} />}
      {open === 'delete' && <DeleteAccount onClose={() => setOpen(null)} />}
    </Section>
  );
}

function ChangePassword({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { changePassword } = useAuth();
  const { toast } = useFeedback();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (next.length < MIN_PASSWORD) return setError('auth.passwordHint');
    setBusy(true);
    setError(null);
    try {
      await changePassword(current, next);
      toast(t('account.passwordChanged'));
      onClose();
    } catch (problem) {
      setError(problemKey(problem));
      setBusy(false);
    }
  };
  return (
    <Dialog open onClose={onClose} title={t('account.changePassword')}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-muted">{t('account.changeBody')}</p>
        <PasswordField id="current-password" label={t('account.currentPassword')} value={current} onChange={setCurrent} />
        <PasswordField id="new-password" label={t('auth.newPassword')} value={next} onChange={setNext} isNew />
        {error && <Notice kind="error">{t(error)}</Notice>}
        <Button type="submit" busy={busy} className="w-full">{t('auth.savePassword')}</Button>
      </form>
    </Dialog>
  );
}

function DeleteAccount({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const { deleteAccount } = useAuth();
  const [password, setPassword] = useState('');
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await deleteAccount(password); // Signs the person out, so this dialog goes away with the screen.
    } catch (problem) {
      setError(problemKey(problem));
      setBusy(false);
    }
  };
  return (
    <Dialog open onClose={onClose} title={t('account.delete')}>
      <form onSubmit={submit} className="space-y-4">
        <Notice kind="warning">{t('account.deleteBody')}</Notice>
        <ul className="list-disc space-y-1 ps-5"><li>{t('account.deleteServer')}</li><li>{t('account.deleteDevice')}</li></ul>
        <p className="text-muted">{t('account.deleteExport')}</p>
        <PasswordField id="delete-password" label={t('auth.password')} value={password} onChange={setPassword} />
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 shrink-0 accent-current" checked={sure} onChange={(e) => setSure(e.target.checked)} />{t('account.deleteSure')}
        </label>
        {error && <Notice kind="error">{t(error)}</Notice>}
        <Button type="submit" variant="danger" busy={busy} disabled={!sure || !password} className="w-full">{t('account.deleteNow')}</Button>
      </form>
    </Dialog>
  );
}
