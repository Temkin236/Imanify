import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Bell, BellOff, LogOut, Menu, Moon, Search, Sun } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useReminderToggle } from '../../hooks/useReminderToggle';
import { useReminders } from '../../hooks/useReminders';
import { useI18n } from '../../i18n';
import { Link, useRouter } from '../../lib/router';
import { MAINTAINER } from '../../config';
import { Mark } from '../Brand';
import { InstallButton } from '../InstallButton';
import { OfflineBanner } from '../PwaStatus';
import { Dialog, IconButton, useFeedback } from '../ui';
import { MOBILE_TABS, NAV } from './nav';
import { QuickSearch } from './QuickSearch';

export function ThemeToggle() {
  const { t } = useI18n();
  const { theme, toggleTheme } = usePreferences();
  return (
    <IconButton label={t(theme === 'dark' ? 'theme.toLight' : 'theme.toDark')} icon={theme === 'dark' ? Sun : Moon} onClick={toggleTheme} />
  );
}

export function Credit() {
  const { t } = useI18n();
  return (
    <p className="text-sm text-muted">
      {t('about.credit')}{' '}
      <a className="font-semibold text-aurora underline-offset-4 hover:underline" href={MAINTAINER.url} target="_blank" rel="noreferrer">
        {MAINTAINER.name} ({MAINTAINER.handle})
      </a>.
    </p>
  );
}

function ProfileMenu() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const { confirm } = useFeedback();
  const { tab } = useRouter();
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => { if (ref.current) ref.current.open = false; };

  useEffect(close, [tab]);
  useEffect(() => {
    const onPointer = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) close(); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !ref.current?.open) return;
      close();
      ref.current.querySelector('summary')?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const item = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start font-semibold hover:bg-raised';
  return (
    <details ref={ref} className="relative">
      <summary aria-label={t('nav.account')} title={t('nav.account')}
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-xl [&::-webkit-details-marker]:hidden">
        <span className="flex size-9 items-center justify-center rounded-full bg-raised font-bold text-aurora uppercase" aria-hidden>{user.email[0]}</span>
      </summary>
      <div className="card absolute end-0 top-full z-40 mt-2 w-64 p-2">
        <p className="truncate px-3 py-2 text-sm text-muted">{user.email}</p>
        {NAV.filter((n) => n.tab === 'profile' || n.tab === 'settings').map((n) => (
          <Link key={n.tab} to={n.tab} onClick={close} className={item}><n.icon size={18} aria-hidden />{t(n.label)}</Link>
        ))}
        <button
          type="button" className={`${item} text-danger`}
          onClick={async () => {
            close();
            if (await confirm({ title: t('auth.logout'), message: t('auth.logoutConfirm'), action: t('auth.logout') })) await logout();
          }}
        >
          <LogOut size={18} aria-hidden />{t('auth.logout')}
        </button>
      </div>
    </details>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { tab } = useRouter();
  const [searching, setSearching] = useState(false);
  const [more, setMore] = useState(false);
  const reminders = useReminderToggle();
  const main = useRef<HTMLElement>(null);
  const firstScreen = useRef(true);
  const current = NAV.find((item) => item.tab === tab) ?? NAV[0];
  useReminders();

  useEffect(() => {
    document.title = `${t(current.label)} · Imanify`;
    // Moves screen readers and the keyboard to the new screen, but not on first load.
    if (!firstScreen.current) main.current?.focus({ preventScroll: true });
    firstScreen.current = false;
  }, [tab]);
  useEffect(() => { document.title = `${t(current.label)} · Imanify`; }, [t, current.label]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const moreItems = NAV.filter((item) => !MOBILE_TABS.includes(item.tab));
  return (
    <div className="lg:flex">
      <a href="#main" className="sr-only z-50 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:start-4 focus:top-4">
        {t('nav.skip')}
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-e border-line bg-surface/50 p-4 lg:flex">
        <Link to="home" className="mb-6 flex items-center gap-3 rounded-xl px-2 text-xl font-bold"><Mark />Imanify</Link>
        <nav aria-label={t('nav.main')} className="min-h-0 flex-1 overflow-y-auto">
          <ul className="space-y-1">
            {NAV.map((item) => (
              <li key={item.tab}>
                <Link to={item.tab} aria-current={item.tab === tab ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 tone-${item.tone} rounded-xl px-2 font-semibold transition ${item.tab === tab ? 'bg-linear-to-r from-tone/25 to-transparent text-ink rtl:bg-linear-to-l' : 'text-muted hover:bg-raised/60 hover:text-ink'}`}>
                  <span className={`badge size-8 ${item.tab === tab ? 'badge-solid' : ''}`}><item.icon size={18} aria-hidden /></span>{t(item.label)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-line bg-bg/95 pt-[env(safe-area-inset-top)] backdrop-blur">
          <OfflineBanner />
          <div className="flex h-16 items-center gap-1 px-3 sm:px-6">
            <Link to="home" className="flex min-w-0 items-center gap-2 rounded-xl text-lg font-bold lg:hidden"><Mark size={32} /><span className="truncate">Imanify</span></Link>
            <button type="button" onClick={() => setSearching(true)}
              className="hidden min-h-11 w-full max-w-sm items-center gap-3 rounded-xl border border-line bg-surface px-4 text-start text-muted hover:border-aurora lg:flex">
              <Search size={18} aria-hidden /><span className="min-w-0 flex-1 truncate">{t('search.placeholder')}</span><kbd className="text-xs">Ctrl K</kbd>
            </button>
            <div className="ms-auto flex shrink-0 items-center">
              <IconButton label={t('search.title')} icon={Search} onClick={() => setSearching(true)} className="lg:hidden" />
              <span className="hidden sm:block"><InstallButton compact /></span>
              {reminders.supported && (
                <span className="hidden sm:block">
                  <IconButton label={t(reminders.on ? 'reminder.turnOff' : 'reminder.turnOn')} icon={reminders.on ? Bell : BellOff} active={reminders.on} onClick={() => void reminders.toggle()} />
                </span>
              )}
              <ThemeToggle />
              <ProfileMenu />
            </div>
          </div>
        </header>

        <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pt-5 pb-[calc(6.5rem+env(safe-area-inset-bottom))] outline-none sm:px-6 lg:pb-10">
          <div key={tab} className="page-in">{children}</div>
          <footer className="mt-10 border-t border-line pt-5"><Credit /></footer>
        </main>
      </div>

      <nav aria-label={t('nav.main')} className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {MOBILE_TABS.map((name) => {
            const item = NAV.find((n) => n.tab === name)!;
            return (
              <li key={name} className="min-w-0">
                <Link to={name} aria-current={name === tab ? 'page' : undefined}
                  className={`flex h-16 flex-col items-center justify-center gap-1 px-1 tone-${item.tone} text-xs font-semibold ${name === tab ? 'text-tone' : 'text-muted'}`}>
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${name === tab ? 'bg-tone/20' : ''}`}><item.icon size={21} aria-hidden /></span><span className="max-w-full truncate">{t(name === 'prayer' ? 'nav.prayerShort' : item.label)}</span>
                </Link>
              </li>
            );
          })}
          <li className="min-w-0">
            <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog"
              className={`flex h-16 w-full flex-col items-center justify-center gap-1 px-1 text-xs font-semibold tone-${current.tone} ${MOBILE_TABS.includes(tab) ? 'text-muted' : 'text-tone'}`}>
              <span className={`flex h-7 w-12 items-center justify-center rounded-full transition ${MOBILE_TABS.includes(tab) ? '' : 'bg-tone/20'}`}><Menu size={21} aria-hidden /></span><span className="max-w-full truncate">{t('nav.more')}</span>
            </button>
          </li>
        </ul>
      </nav>

      <Dialog open={more} onClose={() => setMore(false)} title={t('nav.more')}>
        <ul className="grid grid-cols-2 gap-2">
          {moreItems.map((item) => (
            <li key={item.tab}>
              <Link to={item.tab} onClick={() => setMore(false)} aria-current={item.tab === tab ? 'page' : undefined}
                className={`flex min-h-14 items-center gap-3 card tone-${item.tone} px-3 font-semibold ${item.tab === tab ? 'text-tone' : ''}`}>
                <span className="badge badge-solid size-9"><item.icon size={18} aria-hidden /></span><span className="min-w-0">{t(item.label)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 sm:hidden"><InstallButton /></div>
      </Dialog>
      {searching && <QuickSearch onClose={() => setSearching(false)} />}
    </div>
  );
}
