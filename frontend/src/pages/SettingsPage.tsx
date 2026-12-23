import { BellRing, Bug, Clock, Languages, MapPin, MessageCircle, Palette, Settings, ShieldCheck, Smartphone, Trash2, UserRound } from 'lucide-react';
import { AccountSettings } from '../components/AccountSettings';
import { InstallButton } from '../components/InstallButton';
import { PlaceBar } from '../components/PlaceBar';
import { PrayerMethod } from '../components/PrayerMethod';
import { Button, Choice, Notice, PageHeader, Section, Switch, useFeedback } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePreferences, type Translation } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useInstall } from '../hooks/useInstall';
import { useReminderToggle } from '../hooks/useReminderToggle';
import { useI18n } from '../i18n';
import { LANGUAGES } from '../i18n/languages';
import { listKeys, removeKey, userKey } from '../lib/storage';
import { formatHijri, toHijri } from '../services/hijri';

const PRIVACY = [
  ['privacy.account', UserRound], ['privacy.device', Smartphone], ['privacy.place', MapPin], ['privacy.ai', MessageCircle], ['privacy.errors', Bug]
] as const;
const LOCAL_DATA = ['azkar', 'ramadan', 'charity', 'currency', 'notes', 'reflections', 'lastRead', 'conversation'];

export default function SettingsPage() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { prefs, update, theme, toggleTheme } = usePreferences();
  const { schedule } = useWorship();
  const { toast, confirm } = useFeedback();
  const reminders = useReminderToggle();
  const { state } = useInstall();

  const clearDevice = async () => {
    if (!(await confirm({ title: t('settings.clear'), message: t('settings.clearConfirm'), action: t('settings.clear') }))) return;
    for (const name of LOCAL_DATA) removeKey(userKey(user.id, name));
    listKeys('times:').forEach(removeKey);
    toast(t('settings.cleared'));
  };

  return (
    <>
      <PageHeader title={t('nav.settings')} icon={Settings} tone="sapphire" />
      <div className="stagger grid items-start gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <Section title={t('settings.look')} icon={Palette} tone="violet">
            <Switch label={t('settings.light')} hint={t('settings.lightHint')} checked={theme === 'light'} onChange={toggleTheme} />
            <div className="border-t border-line py-3">
              <p className="mb-1 font-semibold">{t('settings.textSize')}</p>
              <Choice label={t('settings.textSize')} value={prefs.textScale} onChange={(textScale) => update({ textScale })}
                options={[{ value: 1, label: t('settings.normal') }, { value: 1.125, label: t('settings.large') }, { value: 1.25, label: t('settings.larger') }]} />
            </div>
            <div className="border-t border-line"><Switch label={t('settings.motion')} hint={t('settings.motionHint')} checked={prefs.reduceMotion} onChange={(reduceMotion) => update({ reduceMotion })} /></div>
          </Section>

          <Section title={t('settings.languages')} icon={Languages} tone="aurora">
            <p className="mb-1 font-semibold">{t('settings.language')}</p>
            <Choice label={t('settings.language')} value={prefs.language} options={LANGUAGES} onChange={(next) => update({ language: next })} />
            <p className="mt-3 mb-1 font-semibold">{t('quran.translation')}</p>
            <Choice<Translation> label={t('quran.translation')} value={prefs.translation} onChange={(translation) => update({ translation })}
              options={[{ value: 'en', label: 'English' }, { value: 'am', label: 'አማርኛ' }, { value: 'both', label: t('quran.both') }, { value: 'none', label: t('quran.arabicOnly') }]} />
          </Section>

          <Section title={t('prayer.settings')} icon={Clock} tone="sapphire">
            <PlaceBar />
            <PrayerMethod />
            <div className="mt-3 border-t border-line"><Switch label={t('settings.hour12')} checked={prefs.hour12} onChange={(hour12) => update({ hour12 })} /></div>
            <div className="border-t border-line pt-3">
              <p className="font-semibold">{t('settings.hijri')}</p>
              <p className="mb-1 text-sm text-muted">{t('settings.hijriHint', { date: formatHijri(toHijri(schedule.todayKey, prefs.hijriAdjust), language) })}</p>
              <Choice label={t('settings.hijri')} value={prefs.hijriAdjust} onChange={(hijriAdjust) => update({ hijriAdjust })}
                options={[-2, -1, 0, 1, 2].map((value) => ({ value, label: value > 0 ? `+${value}` : String(value) }))} />
            </div>
          </Section>

        </div>
        <div className="min-w-0 space-y-4">
          <Section title={t('settings.app')} icon={BellRing} tone="gold">
            {reminders.supported
              ? <Switch label={t('settings.reminders')} hint={t('reminder.limit')} checked={reminders.on} onChange={() => void reminders.toggle()} />
              : <Notice>{t('reminder.unsupported')}</Notice>}
            <div className="border-t border-line"><Switch label={t('settings.ramadan')} hint={t('settings.ramadanHint')} checked={prefs.ramadanTools} onChange={(ramadanTools) => update({ ramadanTools })} /></div>
            <div className="border-t border-line pt-4">{state === 'installed' ? <p className="text-success">{t('install.isInstalled')}</p> : <InstallButton />}</div>
          </Section>

          <AccountSettings />

          <Section title={t('settings.privacy')} icon={ShieldCheck} tone="success">
            <ul className="space-y-3">
              {PRIVACY.map(([key, Icon]) => <li key={key} className="flex items-start gap-3"><Icon size={18} className="mt-1 shrink-0 text-tone" aria-hidden /><span className="min-w-0">{t(key)}</span></li>)}
            </ul>
            <div className="mt-4 border-t border-line pt-4">
              <Button variant="danger" onClick={() => void clearDevice()}><Trash2 size={18} aria-hidden />{t('settings.clear')}</Button>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
