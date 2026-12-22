import { createContext, useCallback, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type ReactNode } from 'react';

/** Screens live at `/?tab=quran&surah=2`, so old links and app shortcuts keep working. */
export const TABS = [
  'home', 'quran', 'azkar', 'prayer', 'chat', 'ramadan', 'calendar', 'profile', 'settings', 'about', 'login', 'register', 'forgot', 'reset'
] as const;
export type Tab = (typeof TABS)[number];
export type Params = Record<string, string | number>;

/** The screens for someone who is not signed in. */
export const AUTH_TABS = ['login', 'register', 'forgot', 'reset'] as const;
export type AuthTab = (typeof AUTH_TABS)[number];
export const isAuthTab = (tab: Tab): tab is AuthTab => (AUTH_TABS as readonly Tab[]).includes(tab);

interface Route {
  tab: Tab;
  params: URLSearchParams;
}

interface RouterValue extends Route {
  navigate: (tab: Tab, params?: Params, options?: { replace?: boolean }) => void;
}

export function parseRoute(search: string): Route {
  const params = new URLSearchParams(search);
  const tab = params.get('tab') as Tab;
  params.delete('tab');
  return { tab: TABS.includes(tab) ? tab : 'home', params };
}

export function hrefFor(tab: Tab, params: Params = {}): string {
  const query = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  if (tab === 'home' && query.size === 0) return '/';
  return `/?${new URLSearchParams([['tab', tab], ...query])}`;
}

const RouterContext = createContext<RouterValue | null>(null);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState(() => window.location.search);

  useEffect(() => {
    const onPop = () => setSearch(window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback<RouterValue['navigate']>((tab, params, options) => {
    const href = hrefFor(tab, params);
    const changedTab = parseRoute(window.location.search).tab !== tab;
    window.history[options?.replace ? 'replaceState' : 'pushState'](null, '', href);
    setSearch(window.location.search);
    if (changedTab) window.scrollTo(0, 0);
  }, []);

  const value = useMemo(() => ({ ...parseRoute(search), navigate }), [search, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterValue {
  const value = useContext(RouterContext);
  if (!value) throw new Error('useRouter must be used within RouterProvider');
  return value;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: Tab;
  params?: Params;
}

/** A real link: it can be opened in a new tab, copied and reached by keyboard. */
export function Link({ to, params, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  return (
    <a
      {...rest}
      href={hrefFor(to, params)}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        navigate(to, params);
      }}
    />
  );
}
