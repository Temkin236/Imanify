import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, MailCheck } from 'lucide-react';
import { Mark } from '../components/Brand';
import { Credit, ThemeToggle } from '../components/layout/AppShell';
import { OfflineBanner } from '../components/PwaStatus';
import { Button, Choice, IconButton, Notice } from '../components/ui';
import { usePreferences } from '../context/PreferencesContext';
import { useSession } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { LANGUAGES } from '../i18n/languages';
import { Link, useRouter } from '../lib/router';
import { ApiError } from '../services/api';

const MIN_PASSWORD = 8;

export function AuthPage() {
  const { t } = useI18n();
  const { tab } = useRouter();
  const { prefs, update } = usePreferences();
  const { login, register } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmEmail, setConfirmEmail] = useState(false);
  const creating = tab === 'register';

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (creating && password.length < MIN_PASSWORD) return setError(t('auth.passwordHint'));
    setBusy(true);
    try {
      if (!creating) await login(email, password);
      else if ((await register(email, password)) === 'confirm-email') setConfirmEmail(true);
    } catch (problem) {
      const status = problem instanceof ApiError ? problem.status : 0;
      setError(
        status === 401 ? t('auth.wrong') : status === 409 ? t('auth.exists') : status === 429 ? t('auth.tooMany')
          : status === 0 || status >= 500 ? t('auth.unreachable') : (problem as Error).message
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <OfflineBanner />
      <div className="flex justify-end p-3"><ThemeToggle /></div>
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-8 px-4 pb-10 lg:grid-cols-2 lg:gap-16">
        <section className="self-center">
          <div className="flex items-center gap-3"><Mark size={52} /><span className="text-3xl font-bold">Imanify</span></div>
          <p className="mt-5 max-w-md text-xl font-semibold sm:text-2xl">{t('auth.welcome')}</p>
          <p className="mt-2 max-w-md text-muted">{t('auth.about')}</p>
        </section>

        <section className="card p-5 sm:p-7">
          {confirmEmail ? (
            <div className="space-y-4 text-center">
              <MailCheck size={40} className="mx-auto text-aurora" aria-hidden />
              <h1 className="text-2xl font-bold">{t('auth.checkEmail')}</h1>
              <p className="text-muted">{t('auth.checkEmailBody', { email })}</p>
              <Link to="login" onClick={() => setConfirmEmail(false)} className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('auth.login')}</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h1 className="text-2xl font-bold">{t(creating ? 'auth.register' : 'auth.login')}</h1>
              <div>
                <label htmlFor="email" className="mb-1 block font-semibold">{t('auth.email')}</label>
                <input id="email" type="email" required autoComplete="email" dir="ltr" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label htmlFor="password" className="mb-1 block font-semibold">{t('auth.password')}</label>
                <div className="relative">
                  <input
                    id="password" type={visible ? 'text' : 'password'} required dir="ltr" className="field pe-14"
                    autoComplete={creating ? 'new-password' : 'current-password'} aria-describedby={creating ? 'password-hint' : undefined}
                    value={password} onChange={(e) => setPassword(e.target.value)}
                  />
                  <IconButton label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')} icon={visible ? EyeOff : Eye}
                    onClick={() => setVisible(!visible)} className="absolute end-1 top-1/2 -translate-y-1/2" />
                </div>
                {creating && <p id="password-hint" className="mt-1 text-sm text-muted">{t('auth.passwordHint')}</p>}
              </div>
              {error && <Notice kind="error">{error}</Notice>}
              <Button type="submit" busy={busy} className="w-full">{t(creating ? 'auth.register' : 'auth.login')}</Button>
              <p className="text-center text-muted">
                {t(creating ? 'auth.haveAccount' : 'auth.noAccount')}{' '}
                <Link to={creating ? 'login' : 'register'} onClick={() => setError('')} className="inline-flex min-h-11 items-center font-semibold text-aurora">
                  {t(creating ? 'auth.login' : 'auth.register')}
                </Link>
              </p>
            </form>
          )}
        </section>
      </main>
      <footer className="flex flex-wrap items-center justify-center gap-4 p-4">
        <Choice label={t('settings.language')} value={prefs.language} options={LANGUAGES} onChange={(language) => update({ language })} />
        <Credit />
      </footer>
    </div>
  );
}
