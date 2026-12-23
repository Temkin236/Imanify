import type { ComponentType } from 'react';
import { HeartHandshake, MoonStar, Sparkles, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { CharityView } from '../components/ramadan/CharityView';
import { FastingView } from '../components/ramadan/FastingView';
import { LaylatulQadrView } from '../components/ramadan/LaylatulQadrView';
import { NightPrayerView } from '../components/ramadan/NightPrayerView';
import { MoonPhase, Skyline, Stars } from '../components/Sky';
import { Choice, PageHeader, Progress } from '../components/ui';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useNow } from '../hooks/useNow';
import { useI18n } from '../i18n';
import { daysBetween, formatCountdown, formatDate, toSeconds, wallClock } from '../lib/dates';
import { useRouter } from '../lib/router';
import { hijriMonthLength, hijriMonthStart, nextHijri, toHijri } from '../services/hijri';

const VIEWS = { fasting: FastingView, night: NightPrayerView, qadr: LaylatulQadrView, charity: CharityView } satisfies Record<string, ComponentType>;
type View = keyof typeof VIEWS;
const ICONS: Record<View, LucideIcon> = { fasting: UtensilsCrossed, night: MoonStar, qadr: Sparkles, charity: HeartHandshake };
const NAMES = Object.keys(VIEWS) as View[];

export default function RamadanPage() {
  const { t } = useI18n();
  const { params, navigate } = useRouter();
  const { prefs } = usePreferences();
  const { schedule } = useWorship();
  const asked = params.get('view') as View;
  const view = NAMES.includes(asked) ? asked : 'fasting';
  const isRamadan = toHijri(schedule.todayKey, prefs.hijriAdjust).month === 9;
  const Current = VIEWS[view];
  return (
    <>
      <PageHeader title={t('nav.ramadan')} subtitle={t('ramadan.subtitle')} />
      <Hero />
      <div className="mb-4">
        <Choice<View> tabs label={t('ramadan.views')} value={view} onChange={(next) => navigate('ramadan', { view: next }, { replace: true })}
          options={NAMES.map((value) => ({ value, icon: ICONS[value], label: t(value === 'night' && isRamadan ? 'night.taraweeh' : `ramadan.view.${value}`) }))} />
      </div>
      <div key={view} className="page-in"><Current /></div>
    </>
  );
}

function Hero() {
  const { t, language } = useI18n();
  const { prefs: { hijriAdjust } } = usePreferences();
  const { schedule } = useWorship();
  const clock = wallClock(useNow(), schedule.timeZone);
  const today = schedule.todayKey;
  const hijri = toHijri(today, hijriAdjust);
  const isRamadan = hijri.month === 9;
  const start = isRamadan ? hijriMonthStart(today, hijriAdjust) : nextHijri(today, 9, 1, hijriAdjust);
  const times = schedule.today;
  const toFajr = times ? toSeconds(times.fajr) - clock.seconds : 0;
  const toMaghrib = times ? toSeconds(times.maghrib) - clock.seconds : 0;
  const countdown = toFajr > 0 ? { key: 'ramadan.untilSuhoor' as const, left: toFajr } : toMaghrib > 0 ? { key: 'ramadan.untilIftar' as const, left: toMaghrib } : null;
  return (
    <div className="hero mb-4 flex items-center gap-4 p-5 sm:gap-6 sm:p-7" data-sky="night">
      <Stars />
      <Skyline />
      <MoonPhase day={hijri.day} />
      <div className="min-w-0 flex-1">
        {isRamadan ? <>
          <p className="text-sm">{t('ramadan.dayOf', { day: hijri.day, total: hijriMonthLength(start, hijriAdjust) })}</p>
          <div className="mt-2"><Progress value={hijri.day} max={hijriMonthLength(start, hijriAdjust)} label={t('nav.ramadan')} /></div>
          {countdown && <p className="mt-1 flex flex-wrap items-end justify-between gap-2"><span className="text-xl font-bold">{t(countdown.key)}</span><span dir="ltr" role="timer" className="tabular text-4xl font-bold text-aurora">{formatCountdown(countdown.left)}</span></p>}
          {!countdown && times && <p className="mt-1 text-xl font-bold">{t('ramadan.fastOver')}</p>}
        </> : <>
          <p className="text-xl font-bold sm:text-3xl">{t('ramadan.startsIn', { count: daysBetween(today, start) })}</p>
          <p>{t('ramadan.expected', { date: formatDate(start, language, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
        </>}
        <p className="mt-2 text-sm">{t('calendar.sighting')}</p>
      </div>
    </div>
  );
}
