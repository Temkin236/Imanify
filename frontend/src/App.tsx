import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/layout/AppShell';
import { UpdatePrompt } from './components/PwaStatus';
import { Button, FeedbackProvider, Loading, Notice } from './components/ui';
import { AuthProvider, SessionProvider, useSession } from './context/AuthContext';
import { PreferencesProvider } from './context/PreferencesContext';
import { WorshipProvider } from './context/WorshipContext';
import { I18nProvider, useI18n } from './i18n';
import { RouterProvider, useRouter, type Tab } from './lib/router';
import { AuthPage } from './pages/AuthPage';

type Screen = Exclude<Tab, 'login' | 'register'>;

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

function ScreenError() {
  const { t } = useI18n();
  return (
    <div className="space-y-3 py-10">
      <Notice kind="error">{t('common.screenFailed')}</Notice>
      <Button onClick={() => window.location.reload()}>{t('update.reload')}</Button>
    </div>
  );
}

function Screens() {
  const { t } = useI18n();
  const { user } = useSession();
  const { tab, navigate } = useRouter();
  const isAuthTab = tab === 'login' || tab === 'register';

  useEffect(() => {
    if (user && isAuthTab) navigate('home', {}, { replace: true });
    if (!user) document.title = `${t(tab === 'register' ? 'auth.register' : 'auth.login')} · Imanify`;
  }, [user, isAuthTab, tab, navigate, t]);

  // The address stays as it was, so a shared link opens the right screen after sign-in.
  if (!user) return <AuthPage />;
  const Screen = SCREENS[isAuthTab ? 'home' : tab];
  return (
    <AuthProvider key={user.id} user={user}>
      <WorshipProvider>
        <AppShell>
          <ErrorBoundary resetKey={tab} fallback={<ScreenError />}>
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
