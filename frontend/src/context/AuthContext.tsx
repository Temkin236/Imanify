import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { listKeys, removeKey, useStored, writeJSON, userKey } from '../lib/storage';
import { api, ApiError, clearSession, saveSession, SESSION_KEY, type Profile, type Session } from '../services/api';

type SignUpResult = 'signed-in' | 'confirm-email';

interface AuthValue {
  user: Session['user'];
  profile: Profile | null;
  profileFailed: boolean;
  reloadProfile: () => void;
  logout: () => Promise<void>;
}

interface SessionValue {
  user: Session['user'] | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<SignUpResult>;
}

const SessionContext = createContext<SessionValue | null>(null);
const AuthContext = createContext<AuthValue | null>(null);

/** Copies of server data. They are removed when the person signs out. */
const SERVER_COPIES = ['bookmarks', 'prayers', 'profile'];

/** Data from before accounts had separate storage goes to the first person to sign in here. */
function adoptOldData(userId: string): void {
  const move = (oldKey: string, name: string, convert: (value: any) => unknown) => {
    const raw = localStorage.getItem(oldKey);
    if (raw === null) return;
    try {
      if (listKeys(userKey(userId, name)).length === 0) writeJSON(userKey(userId, name), convert(JSON.parse(raw)));
      localStorage.removeItem(oldKey);
    } catch {
      /* unreadable old data stays where it is */
    }
  };
  move('calendarNotes', 'notes', (notes) => notes);
  move('imanify_azkar_streak', 'azkar', (old) => ({ date: '', counts: {}, days: old.dates ?? [] }));
  ['imanify_auth_token', 'imanify_auth_user', 'imanify_guest_id', 'imanify_conversation_id', 'imanify_azkar_progress']
    .forEach((key) => localStorage.removeItem(key));
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session] = useStored<Session | null>(SESSION_KEY, null);
  const user = session?.user ?? null;

  const login = useCallback(async (email: string, password: string) => {
    const next = await api.login({ email, password });
    adoptOldData(next.user.id);
    saveSession(next);
  }, []);

  const register = useCallback(async (email: string, password: string): Promise<SignUpResult> => {
    const next = await api.register({ email, password });
    if ('requiresEmailConfirmation' in next) return 'confirm-email';
    adoptOldData(next.user.id);
    saveSession(next);
    return 'signed-in';
  }, []);

  // The token inside the session changes when it is refreshed. The person does not.
  const value = useMemo(() => ({ user, login, register }), [user?.id, user?.email, login, register]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function AuthProvider({ user, children }: { user: Session['user']; children: ReactNode }) {
  const [profile, setProfile] = useStored<Profile | null>(userKey(user.id, 'profile'), null);
  const [profileFailed, setProfileFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setProfileFailed(false);
    api.recordActivity()
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) throw error;
      })
      .then(() => api.profile())
      .then((next) => { if (active) setProfile(next); })
      .catch(() => { if (active) setProfileFailed(true); });
    return () => { active = false; };
  }, [user.id, attempt, setProfile]);

  const logout = useCallback(async () => {
    const remote = api.logout();
    for (const name of SERVER_COPIES) removeKey(userKey(user.id, name));
    clearSession();
    await remote;
  }, [user.id]);

  const reloadProfile = useCallback(() => setAttempt((n) => n + 1), []);
  const value = useMemo(
    () => ({ user, profile, profileFailed, reloadProfile, logout }),
    [user, profile, profileFailed, reloadProfile, logout]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession must be used within SessionProvider');
  return value;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
