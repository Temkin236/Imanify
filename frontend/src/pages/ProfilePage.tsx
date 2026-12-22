import { Award, Lock } from 'lucide-react';
import { Loading, Notice, PageHeader, Section } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useWorship } from '../context/WorshipContext';
import { useI18n } from '../i18n';
import { formatDate, toKey } from '../lib/dates';
import { Link } from '../lib/router';
import { dayStreak } from '../services/azkar';
import { PRAYERS } from '../services/prayerTimes';
import { surahInfo } from '../services/quran';

/** The names the server gives each milestone. */
const MILESTONES = [
  [3, 'streak_3_days'], [7, 'consistent_worshipper_7_days'], [14, 'steadfast_believer_14_days'],
  [21, 'dedicated_servant_21_days'], [30, 'monthly_devotion_30_days'], [60, 'exemplary_devotion_60_days'],
  [100, 'century_of_iman_100_days']
] as const;

export default function ProfilePage() {
  const { t, language } = useI18n();
  const { user, profile, profileFailed, reloadProfile } = useAuth();
  const { bookmarks, prayers, azkar } = useWorship();
  const prayersMarked = Object.values(prayers).reduce((sum, day) => sum + PRAYERS.filter((p) => day[p]).length, 0);
  const notes = bookmarks.filter((b) => b.note);
  return (
    <>
      <PageHeader title={t('nav.profile')} subtitle={user.email} />
      <div className="space-y-4">
        {profileFailed && <Notice kind="warning" onRetry={reloadProfile}>{t('profile.offline')}</Notice>}
        <Section title={t('profile.stats')}>
          {!profile && !profileFailed ? <Loading lines={1} /> : (
            <dl className="grid grid-cols-2 gap-4 lg:grid-cols-5">
              <Stat label={t('home.appStreak')} value={profile ? t('common.days', { count: profile.streak }) : '—'} />
              <Stat label={t('profile.lastActive')} value={profile?.lastActiveDate ? formatDate(toKey(new Date(profile.lastActiveDate)), language, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} />
              <Stat label={t('profile.prayers')} value={String(prayersMarked)} />
              <Stat label={t('home.azkarStreak')} value={t('common.days', { count: dayStreak(azkar.days) })} />
              <Stat label={t('quran.bookmarks')} value={String(bookmarks.length)} />
            </dl>
          )}
          <p className="mt-4 text-sm text-muted">{t('profile.statsNote')}</p>
        </Section>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Section title={t('profile.milestones')}>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MILESTONES.map(([days, id]) => {
                const reached = Boolean(profile && (profile.achievements.includes(id) || profile.streak >= days));
                const Icon = reached ? Award : Lock;
                return (
                  <li key={id} className={`rounded-xl border p-3 ${reached ? 'border-gold' : 'border-line text-muted'}`}>
                    <Icon size={20} className={reached ? 'text-gold' : ''} aria-hidden />
                    <p className="mt-1 font-bold">{t('common.days', { count: days })}</p>
                    <p className="text-sm">{t(reached ? 'profile.reached' : 'profile.notYet')}</p>
                  </li>
                );
              })}
            </ul>
          </Section>
          <Section title={t('profile.notes')} action={<Link to="quran" params={{ view: 'bookmarks' }} className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('profile.allBookmarks')}</Link>}>
            {notes.length === 0 ? <p className="text-muted">{t('profile.noNotes')}</p> : (
              <ul className="space-y-3">
                {notes.slice(0, 5).map((b) => (
                  <li key={`${b.surah}:${b.ayah}`}>
                    <Link to="quran" params={{ surah: b.surah, ayah: b.ayah }} className="font-semibold text-aurora">{surahInfo(b.surah).latin} {b.surah}:{b.ayah}</Link>
                    <p className="break-words">{b.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-sm text-muted">{label}</dt><dd className="text-xl font-bold">{value}</dd></div>;
}
