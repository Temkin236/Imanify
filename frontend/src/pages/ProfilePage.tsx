import { Activity, Award, Bookmark, Clock, Flame, HandHeart, Lock, NotebookPen, Trophy, UserRound, type LucideIcon } from 'lucide-react';
import { Loading, Notice, PageHeader, Section, type Tone } from '../components/ui';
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
      <PageHeader title={t('nav.profile')} subtitle={user.email} icon={UserRound} sky="dawn" tone="violet" />
      <div className="space-y-4">
        {profileFailed && <Notice kind="warning" onRetry={reloadProfile}>{t('profile.offline')}</Notice>}
        <Section title={t('profile.stats')} icon={Activity} tone="violet">
          {!profile && !profileFailed ? <Loading lines={1} /> : (
            <dl className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Stat icon={Flame} tone="gold" label={t('home.appStreak')} value={profile ? t('common.days', { count: profile.streak }) : '—'} />
              <Stat icon={Activity} tone="aurora" label={t('profile.lastActive')} value={profile?.lastActiveDate ? formatDate(toKey(new Date(profile.lastActiveDate)), language, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'} />
              <Stat icon={Clock} tone="sapphire" label={t('profile.prayers')} value={String(prayersMarked)} />
              <Stat icon={HandHeart} tone="rose" label={t('home.azkarStreak')} value={t('common.days', { count: dayStreak(azkar.days) })} />
              <Stat icon={Bookmark} tone="success" label={t('quran.bookmarks')} value={String(bookmarks.length)} />
            </dl>
          )}
          <p className="mt-4 text-sm text-muted">{t('profile.statsNote')}</p>
        </Section>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Section title={t('profile.milestones')} icon={Trophy} tone="gold">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {MILESTONES.map(([days, id]) => {
                const reached = Boolean(profile && (profile.achievements.includes(id) || profile.streak >= days));
                const Icon = reached ? Award : Lock;
                return (
                  <li key={id} className={reached ? 'card tone-gold border-gold p-3' : 'rounded-[1.25rem] border border-line p-3 text-muted'}>
                    {reached ? <span className="badge badge-solid size-9"><Icon size={18} aria-hidden /></span> : <Icon size={20} aria-hidden />}
                    <p className="mt-1 font-bold">{t('common.days', { count: days })}</p>
                    <p className="text-sm">{t(reached ? 'profile.reached' : 'profile.notYet')}</p>
                  </li>
                );
              })}
            </ul>
          </Section>
          <Section title={t('profile.notes')} icon={NotebookPen} tone="success" action={<Link to="quran" params={{ view: 'bookmarks' }} className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('profile.allBookmarks')}</Link>}>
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

function Stat({ label, value, icon: Icon, tone }: { label: string; value: string; icon: LucideIcon; tone: Tone }) {
  return (
    <div className={`card tone-${tone} p-3 last:odd:col-span-2 lg:last:odd:col-span-1`}>
      <dt className="text-sm text-muted"><span className="badge mb-2 flex size-9"><Icon size={18} aria-hidden /></span>{label}</dt>
      <dd className="text-xl font-bold">{value}</dd>
    </div>
  );
}
