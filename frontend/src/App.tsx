import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { UpdatePrompt } from './components/PwaStatus';
import { Button, FeedbackProvider, Loading, Notice } from './components/ui';
import { AuthProvider, SessionProvider, useSession } from './context/AuthContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { WorshipProvider } from './context/WorshipContext';
import { I18nProvider, useI18n } from './i18n';
import { isAuthTab, RouterProvider, useRouter, type AuthTab, type Tab } from './lib/router';
import { AuthPage } from './pages/AuthPage';

type Screen = Exclude<Tab, AuthTab>;

const SCREENS: Record<Screen, ComponentType> = {
  home: lazy(() => import('./pages/HomePage')),
  quran: lazy(() => import('./pages/QuranPage')),
  azkar: lazy(() => import('./pages/AzkarPage')),
  prayer: lazy(() => import('./pages/PrayerPage')),
  chat: lazy(() => import('./pages/ChatPage')),
  ramadan: lazy(() => import('./pages/RamadanPage')),
  calendar: lazy(() => import('./pages/CalendarPage')),
  profile: lazy(() => import('./pages/ProfilePage')),
  settings: lazy(() => import('./pages/SettingsPage')),
  about: lazy(() => import('./pages/AboutPage'))
};

function ScreenError({ errorId }: { errorId: string | null }) {
  const { t } = useI18n();
  return (
    <div className="space-y-3 py-10">
      <Notice kind="error">{t('common.screenFailed')}</Notice>
      {errorId && <p className="text-sm text-muted">{t('common.errorId', { id: errorId })}</p>}
      <Button onClick={() => window.location.reload()}>{t('update.reload')}</Button>
    </div>
  );
}

function Screens() {
  const { t } = useI18n();
  const { user, emailLink } = useSession();
  const { tab, navigate } = useRouter();
  // The reset form comes first, even for someone who is still signed in on this device.
  const showAuth = !user || emailLink?.kind === 'reset';

  useEffect(() => {
    if (!showAuth && isAuthTab(tab)) navigate('home', {}, { replace: true });
    if (showAuth) document.title = `${t(emailLink?.kind === 'reset' ? 'auth.resetTitle' : tab === 'register' ? 'auth.register' : 'auth.login')} · Imanify`;
  }, [showAuth, emailLink, tab, navigate, t]);

  // The address stays as it was, so a shared link opens the right screen after sign-in.
  if (showAuth) return <AuthPage />;
  const Screen = SCREENS[isAuthTab(tab) ? 'home' : tab];
  return (
    <AuthProvider key={user.id} user={user}>
      <WorshipProvider>
        <AppShell>
          <ErrorBoundary resetKey={tab} fallback={(errorId) => <ScreenError errorId={errorId} />}>
            <Suspense fallback={<Loading lines={4} />}><Screen /></Suspense>
          </ErrorBoundary>
        </AppShell>
      </WorshipProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <I18nProvider>
        <FeedbackProvider>
          <RouterProvider>
            <SessionProvider>
              <Screens />
              <UpdatePrompt />
            </SessionProvider>
          </RouterProvider>
        </FeedbackProvider>
      </I18nProvider>
    </PreferencesProvider>
  );
}
