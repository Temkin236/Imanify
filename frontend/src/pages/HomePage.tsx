import { useEffect, useState } from 'react';
import {
  BookOpen, CalendarDays, CalendarHeart, Clock, CloudSun, Compass, ExternalLink, Flame, HandHeart, Headphones, History, ListChecks, MessageCircle,
  Moon, MoonStar, PenLine, Quote, ScrollText, Sunrise,
  type LucideIcon
} from 'lucide-react';
import { DayArc } from '../components/DayArc';
import { FastToday } from '../components/FastToday';
import { InstallCard } from '../components/InstallCard';
import { PlaceBar } from '../components/PlaceBar';
import { PrayerList } from '../components/PrayerList';
import { Skyline, Stars } from '../components/Sky';
import { Empty, Progress, Ring, Section, type Tone } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import dailyHadith from '../data/dailyHadith.json';
import dailyVerses from '../data/dailyVerses.json';
import { useNow } from '../hooks/useNow';
import { useI18n, type MessageKey } from '../i18n';
import { daysBetween, formatCountdown, formatDate, formatTime, fromKey, toKey, wallClock } from '../lib/dates';
import { Link, type Params, type Tab } from '../lib/router';
import { useStored, userKey } from '../lib/storage';
import { categoryProgress, dayStreak } from '../services/azkar';
import { formatHijri, toHijri } from '../services/hijri';
import { upcomingDates } from '../services/islamicDates';
import { findNextPrayer, PRAYERS, skyAt } from '../services/prayerTimes';
import { surahInfo } from '../services/quran';
import { fetchWeather, type Weather } from '../services/weather';

const ACTIONS: Array<{ label: MessageKey; icon: LucideIcon; tone: Tone; tab: Tab; params?: Params }> = [
  { label: 'action.readQuran', icon: BookOpen, tone: 'success', tab: 'quran' },
  { label: 'action.listen', icon: Headphones, tone: 'aurora', tab: 'quran', params: { surah: 1, play: 1 } },
  { label: 'action.morning', icon: Sunrise, tone: 'gold', tab: 'azkar', params: { category: 'morning' } },
  { label: 'action.evening', icon: Moon, tone: 'violet', tab: 'azkar', params: { category: 'evening' } },
  { label: 'home.prayerTimes', icon: Clock, tone: 'sapphire', tab: 'prayer' },
  { label: 'action.qibla', icon: Compass, tone: 'rose', tab: 'prayer', params: { view: 'qibla' } },
  { label: 'action.ask', icon: MessageCircle, tone: 'violet', tab: 'chat' },
  { label: 'nav.ramadan', icon: MoonStar, tone: 'gold', tab: 'ramadan' },
  { label: 'nav.calendar', icon: CalendarDays, tone: 'rose', tab: 'calendar' }
];

function greetingKey(hour: number): MessageKey {
  if (hour < 5) return 'greeting.night';
  if (hour < 12) return 'greeting.morning';
  if (hour < 17) return 'greeting.afternoon';
  return 'greeting.evening';
}

function useWeather(): Weather | null {
  const { prefs: { place } } = usePreferences();
  const [weather, setWeather] = useState<Weather | null>(null);
  useEffect(() => {
    setWeather(null);
    const controller = new AbortController();
    fetchWeather(place, controller.signal).then(setWeather).catch(() => undefined);
    return () => controller.abort();
  }, [place.latitude, place.longitude]);
  return weather;
}

function Hero() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { prefs } = usePreferences();
  const { schedule } = useWorship();
  const weather = useWeather();
  const now = useNow();
  const clock = wallClock(now, schedule.timeZone);
  const next = schedule.today && findNextPrayer(schedule.today, schedule.tomorrow, clock.seconds);
  const name = user.email.split('@')[0];
  const sky = schedule.today ? skyAt(schedule.today, clock.seconds) : 'day';

  return (
    <section className="hero p-5 sm:p-7" data-sky={sky}>
      {sky !== 'day' && <Stars />}
      <Skyline />
      <div className="grid gap-6 md:grid-cols-[1fr_1.15fr] md:items-center">
        <div className="min-w-0">
          <p className="font-semibold">{t('greeting.salam')}</p>
          <h1 className="mt-1 text-2xl font-bold break-words sm:text-3xl">{t(greetingKey(Math.floor(clock.seconds / 3600)), { name })}</h1>
          <p className="mt-2 text-sm">
            {formatDate(schedule.todayKey, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            <span className="block font-semibold">{formatHijri(toHijri(schedule.todayKey, prefs.hijriAdjust), language)}</span>
          </p>
          {weather && (
            <p className="mt-2 flex items-center gap-2 text-sm"><CloudSun size={16} aria-hidden />{t('home.weather', { degrees: weather.temperature })}</p>
          )}
        </div>
        <div className="min-w-0">
          {next && (
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
              <p>
                <span className="block text-sm">{t(next.tomorrow ? 'prayer.nextTomorrow' : 'prayer.nextIs')}</span>
                <span className="text-xl font-bold">{t(`prayer.${next.name}`)} · {formatTime(next.time, language, prefs.hour12)}</span>
              </p>
              <p className="tabular text-4xl font-bold text-aurora sm:text-5xl" role="timer" aria-label={t('prayer.countdown')} dir="ltr">
                {formatCountdown(next.secondsLeft)}
              </p>
            </div>
          )}
          {schedule.today && <div className="mt-2"><DayArc times={schedule.today} secondsNow={clock.seconds} /></div>}
        </div>
      </div>
    </section>
  );
}

function Today() {
  const { t } = useI18n();
  const { profile } = useAuth();
  const { schedule, prayers, prayersFailed, azkar } = useWorship();
  const { prefs: { ramadanTools } } = usePreferences();
  const record = prayers[schedule.todayKey];
  const prayed = PRAYERS.filter((p) => record?.[p]).length;
  const morning = categoryProgress(azkar, 'morning');
  const evening = categoryProgress(azkar, 'evening');
  const rows = [
    { to: 'prayer' as const, tone: 'sapphire' as const, label: t('home.prayersMarked'), value: prayed, max: 5 },
    { to: 'azkar' as const, params: { category: 'morning' }, tone: 'gold' as const, label: t('action.morning'), value: morning.done, max: morning.total },
    { to: 'azkar' as const, params: { category: 'evening' }, tone: 'violet' as const, label: t('action.evening'), value: evening.done, max: evening.total }
  ];
  return (
    <Section title={t('home.today')} icon={ListChecks} tone="aurora">
      <div className="space-y-4">
        <ul className="grid grid-cols-3 gap-2">
          {rows.map((row) => (
            <li key={row.label}>
              <Link to={row.to} params={row.params} className="flex h-full flex-col items-center gap-2 rounded-xl p-1 text-center text-sm font-semibold hover:bg-raised/50">
                <Ring tone={row.tone} value={row.value} max={row.max} label={row.label}>{row.value}/{row.max}</Ring>{row.label}
              </Link>
            </li>
          ))}
        </ul>
        {ramadanTools && <FastToday />}
        <dl className="grid grid-cols-2 gap-3">
          <div className="tile"><dt className="text-sm text-muted">{t('home.appStreak')}</dt><dd className="mt-1 flex items-center gap-2 text-xl font-bold"><Flame size={20} className="text-gold" aria-hidden />{profile ? t('common.days', { count: profile.streak }) : '…'}</dd></div>
          <div className="tile"><dt className="text-sm text-muted">{t('home.azkarStreak')}</dt><dd className="mt-1 flex items-center gap-2 text-xl font-bold"><Flame size={20} className="text-gold" aria-hidden />{t('common.days', { count: dayStreak(azkar.days) })}</dd></div>
        </dl>
        <p className="text-sm text-muted">{t(prayersFailed ? 'home.trackedOffline' : 'home.trackedNote')}</p>
      </div>
    </Section>
  );
}

function ContinueReading() {
  const { t } = useI18n();
  const { lastRead } = useWorship();
  const surah = lastRead && surahInfo(lastRead.surah);
  return (
    <Section title={t('home.continue')} icon={BookOpen} tone="success">
      {surah && <div className="mb-3"><Progress value={lastRead.ayah} max={surah.ayahs} label={surah.latin} /></div>}
      <p className="mb-4">{surah ? `${surah.latin} · ${t('quran.ayahOf', { ayah: lastRead.ayah, total: surah.ayahs })}` : t('home.notStarted')}</p>
      <Link to="quran" params={lastRead ? { surah: lastRead.surah, ayah: lastRead.ayah } : { surah: 1 }}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl btn-primary px-4 font-semibold text-on-primary">
        <BookOpen size={18} aria-hidden />{t(surah ? 'home.resume' : 'home.start')}
      </Link>
    </Section>
  );
}

function DailyWords() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { schedule: { todayKey } } = useWorship();
  const day = Math.floor(fromKey(todayKey).getTime() / 86_400_000);
  const verse = dailyVerses[day % dailyVerses.length];
  const hadith = dailyHadith[day % dailyHadith.length];
  const [notes, setNotes] = useStored<Record<string, string>>(userKey(user.id, 'reflections'), {});
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Section title={t('home.verse')} icon={Quote} tone="gold" action={
          <Link to="quran" params={{ surah: verse.surah, ayah: verse.ayah }} className="inline-flex min-h-11 items-center font-semibold text-aurora">{surahInfo(verse.surah).latin} {verse.surah}:{verse.ayah}</Link>
        }>
          <p lang="ar" className="quran-text text-2xl sm:text-3xl">{verse.arabic}</p>
          {language !== 'ar' && <p lang={language} className="mt-3">{language === 'am' ? verse.amharic : verse.english}</p>}
        </Section>
        <Section title={t('home.reflection')} icon={PenLine} tone="rose">
          <label htmlFor="reflection" className="mb-2 block text-sm text-muted">{t('home.reflectionPrompt')}</label>
          <textarea id="reflection" rows={3} maxLength={1000} className="field" value={notes[todayKey] ?? ''}
            onChange={(e) => setNotes((all) => ({ ...all, [todayKey]: e.target.value }))} />
          <p className="mt-1 text-sm text-muted">{t('common.onDevice')}</p>
        </Section>
      </div>
      <Section title={t('home.hadith')} icon={ScrollText} tone="violet" action={<span className="text-sm font-semibold text-gold">{hadith.grade}</span>}>
        <p lang="ar" dir="rtl" className="font-arabic text-xl leading-loose">{hadith.arabic}</p>
        {language !== 'ar' && <p lang={language} className="mt-3">{language === 'am' ? hadith.amharic : hadith.english}</p>}
        {language === 'am' && <p className="mt-2 text-sm text-muted">{t('common.draftTranslation')}</p>}
        <p className="mt-2 text-sm text-muted">
          {hadith.narrator} ·{' '}
          <a href={hadith.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-aurora">{hadith.source}<ExternalLink size={14} aria-hidden /></a>
        </p>
      </Section>
    </div>
  );
}

function RecentActivity() {
  const { t, language } = useI18n();
  const { bookmarks, lastRead, prayers, azkar } = useWorship();
  const items: Array<{ at: string; text: string; icon: LucideIcon }> = [];
  if (lastRead) items.push({ at: lastRead.at, icon: BookOpen, text: t('activity.read', { place: `${surahInfo(lastRead.surah).latin} ${lastRead.ayah}` }) });
  for (const b of bookmarks.slice(0, 3)) items.push({ at: b.createdAt, icon: BookOpen, text: t('activity.bookmark', { place: `${surahInfo(b.surah).latin} ${b.ayah}` }) });
  for (const p of Object.values(prayers)) {
    const count = PRAYERS.filter((name) => p[name]).length;
    if (count) items.push({ at: `${p.date}T12:00:00`, icon: Compass, text: t('activity.prayers', { count }) });
  }
  for (const day of azkar.days.slice(-3)) items.push({ at: `${day}T12:00:00`, icon: HandHeart, text: t('activity.azkar') });
  items.sort((a, b) => b.at.slice(0, 10).localeCompare(a.at.slice(0, 10)));
  return (
    <Section title={t('home.recent')} icon={History} tone="aurora">
      {items.length === 0 ? <Empty icon={History} title={t('home.noActivity')} /> : (
        <ul className="space-y-3">
          {items.slice(0, 5).map((item, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="badge size-9"><item.icon size={18} aria-hidden /></span>
              <span className="min-w-0 flex-1">{item.text}</span>
              <span className="shrink-0 text-sm text-muted">{formatDate(toKey(new Date(item.at)), language, { day: 'numeric', month: 'short' })}</span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function Upcoming() {
  const { t, language } = useI18n();
  const { prefs } = usePreferences();
  const { schedule: { todayKey } } = useWorship();
  return (
    <Section title={t('home.upcoming')} icon={CalendarHeart} tone="rose" action={<Link to="calendar" className="inline-flex min-h-11 items-center font-semibold text-aurora">{t('nav.calendar')}</Link>}>
      <ul className="space-y-3">
        {upcomingDates(todayKey, 3, prefs.hijriAdjust).map(({ date, event }) => {
          const days = daysBetween(todayKey, date);
          return (
            <li key={event.id} className="flex items-center justify-between gap-3">
              <span><span className="font-semibold">{t(`event.${event.id}`)}</span><span className="block text-sm text-muted">{formatDate(date, language, { day: 'numeric', month: 'long' })}</span></span>
              <span className="shrink-0 rounded-full border border-gold/40 px-3 py-1 text-sm font-semibold text-gold">{days === 0 ? t('common.today') : t('common.inDays', { count: days })}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted">{t('calendar.sighting')}</p>
    </Section>
  );
}

export default function HomePage() {
  const { t } = useI18n();
  const { prefs } = usePreferences();
  const { schedule } = useWorship();
  const clock = wallClock(useNow(30_000), schedule.timeZone);
  const actions = prefs.ramadanTools ? ACTIONS : ACTIONS.filter((a) => a.tab !== 'ramadan');
  return (
    <div className="stagger space-y-4">
      <Hero />
      <InstallCard />
      <nav aria-label={t('home.quick')} className="grid grid-cols-3 gap-2 lg:grid-cols-9">
        {actions.map((action) => (
          <Link key={action.label} to={action.tab} params={action.params}
            className={`flex min-h-20 flex-col items-center justify-center gap-2 card lift p-2 py-3 text-center text-sm font-semibold tone-${action.tone}`}>
            <span className="badge badge-solid size-11"><action.icon size={22} aria-hidden /></span>{t(action.label)}
          </Link>
        ))}
      </nav>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title={t('home.prayerTimes')} icon={Clock} tone="sapphire"><PlaceBar /><PrayerList secondsNow={clock.seconds} /></Section>
        <div className="space-y-4"><Today /><ContinueReading /></div>
      </div>
      <DailyWords />
      <div className="grid gap-4 lg:grid-cols-2"><RecentActivity /><Upcoming /></div>
    </div>
  );
}
