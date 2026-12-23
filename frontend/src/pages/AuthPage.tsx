import { useState, type FormEvent } from 'react';
import { MailCheck } from 'lucide-react';
import { Mark } from '../components/Brand';
import { Credit, ThemeToggle } from '../components/layout/AppShell';
import { MIN_PASSWORD, PasswordField } from '../components/PasswordField';
import { Skyline, Stars } from '../components/Sky';
import { OfflineBanner } from '../components/PwaStatus';
import { Button, Choice, Notice } from '../components/ui';
import { usePreferences } from '../context/PreferencesContext';
import { useSession } from '../context/AuthContext';
import { useI18n } from '../i18n';
import { LANGUAGES } from '../i18n/languages';
import { Link, useRouter } from '../lib/router';
import { api, ApiError } from '../services/api';

export function AuthPage() {
  const { t } = useI18n();
  const { tab } = useRouter();
  const { prefs, update } = usePreferences();
  const { login, register, emailLink, closeEmailLink, resetPassword } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<'confirm' | 'reset' | null>(null);
  const mode = emailLink?.kind === 'reset' ? 'reset' : tab === 'register' || tab === 'forgot' ? tab : 'login';
  const isNew = mode === 'register' || mode === 'reset';
  const title = t(({ login: 'auth.login', register: 'auth.register', forgot: 'auth.forgotTitle', reset: 'auth.resetTitle' } as const)[mode]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (isNew && password.length < MIN_PASSWORD) return setError(t('auth.passwordHint'));
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else if (mode === 'reset') await resetPassword(password);
      else if (mode === 'forgot') {
        await api.forgotPassword(email);
        setSent('reset');
      } else if ((await register(email, password)) === 'confirm-email') setSent('confirm');
      setPassword('');
    } catch (problem) {
      const status = problem instanceof ApiError ? problem.status : 0;
      setError(
        status === 429 ? t('auth.tooMany') : status === 0 || status >= 500 ? t('auth.unreachable')
          : mode === 'reset' && status === 401 ? t('auth.linkExpired')
            : mode === 'reset' && status === 422 ? t('auth.samePassword')
              : status === 401 ? t('auth.wrong') : status === 409 ? t('auth.exists') : (problem as Error).message
      );
    } finally {
      setBusy(false);
    }
  };
  const leave = () => {
    setError('');
    setSent(null);
    closeEmailLink();
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <OfflineBanner />
      <div className="flex justify-end p-3"><ThemeToggle /></div>
      <main className="mx-auto grid w-full max-w-5xl flex-1 content-center gap-8 px-4 pb-10 lg:grid-cols-2 lg:gap-16">
        <section className="hero self-stretch p-6 pb-16 sm:p-10 sm:pb-28 lg:flex lg:flex-col lg:justify-center" data-sky="night">
          <Stars />
          <Skyline />
          <div className="flex items-center gap-3"><Mark size={52} /><span className="text-3xl font-bold">Imanify</span></div>
          <p className="mt-5 max-w-md text-xl font-semibold sm:text-2xl">{t('auth.welcome')}</p>
          <p className="mt-2 max-w-md">{t('auth.about')}</p>
        </section>

        <section className="card tone-violet p-5 sm:p-7">
          {sent ? (
            <div className="space-y-4 text-center" role="status">
              <MailCheck size={40} className="mx-auto text-aurora" aria-hidden />
              <h1 className="text-2xl font-bold">{t('auth.checkEmail')}</h1>
              <p className="text-muted">{t(sent === 'reset' ? 'auth.resetSent' : 'auth.checkEmailBody', { email })}</p>
              <Link to="login" onClick={leave} className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('auth.login')}</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <h1 className="text-2xl font-bold">{title}</h1>
              {emailLink?.kind === 'confirmed' && <Notice>{t('auth.confirmed')}</Notice>}
              {emailLink?.kind === 'expired' && <Notice kind="warning">{t('auth.linkExpired')}</Notice>}
              {mode === 'forgot' && <p className="text-muted">{t('auth.forgotBody')}</p>}
              {mode === 'reset' && <p className="text-muted">{t('auth.resetBody')}</p>}
              {mode !== 'reset' && (
                <div>
                  <label htmlFor="email" className="mb-1 block font-semibold">{t('auth.email')}</label>
                  <input id="email" type="email" required autoComplete="email" dir="ltr" className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              )}
              {mode !== 'forgot' && (
                <PasswordField id="password" label={t(mode === 'reset' ? 'auth.newPassword' : 'auth.password')} value={password} onChange={setPassword} isNew={isNew} />
              )}
              {error && <Notice kind="error">{error}</Notice>}
              <Button type="submit" busy={busy} className="w-full">{t(mode === 'forgot' ? 'auth.sendLink' : mode === 'reset' ? 'auth.savePassword' : mode === 'register' ? 'auth.register' : 'auth.login')}</Button>
              <div className="text-center text-muted">
                {mode === 'login' && <Link to="forgot" onClick={leave} className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('auth.forgot')}</Link>}
                <p>
                  {(mode === 'login' || mode === 'register') && `${t(mode === 'register' ? 'auth.haveAccount' : 'auth.noAccount')} `}
                  <Link to={mode === 'login' ? 'register' : 'login'} onClick={leave} className="inline-flex min-h-11 items-center font-semibold text-aurora">
                    {t(mode === 'login' ? 'auth.register' : 'auth.login')}
                  </Link>
                </p>
              </div>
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
