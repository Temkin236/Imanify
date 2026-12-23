import { useMemo, useState } from 'react';
import { CalendarDays, CalendarHeart, ChevronLeft, ChevronRight, NotebookPen, Trash2 } from 'lucide-react';
import { Button, Choice, IconButton, Notice, PageHeader, Section, useFeedback } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useWorshipLog } from '../hooks/useWorshipLog';
import { useI18n } from '../i18n';
import { addDays, daysBetween, formatDate, fromKey, type DateKey } from '../lib/dates';
import { useStored, userKey } from '../lib/storage';
import { formatHijri, HIJRI_MONTHS, hijriMonthLength, hijriMonthStart, toHijri } from '../services/hijri';
import { datesOn, upcomingDates } from '../services/islamicDates';

type System = 'gregorian' | 'hijri';
/** 7 January 2024 was a Sunday. */
const WEEK = Array.from({ length: 7 }, (_, i) => `2024-01-${String(7 + i).padStart(2, '0')}`);

export default function CalendarPage() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { prefs } = usePreferences();
  const { schedule: { todayKey } } = useWorship();
  const { toast, confirm } = useFeedback();
  const [system, setSystem] = useStored<System>('calendarSystem', 'gregorian');
  const [selected, setSelected] = useState<DateKey>(todayKey);
  const [notes, setNotes] = useStored<Record<DateKey, string>>(userKey(user.id, 'notes'), {});
  const [log] = useWorshipLog();
  const [draft, setDraft] = useState<string | null>(null);
  const adjust = prefs.hijriAdjust;

  // The month on screen is the one that holds the selected day.
  const { start, length } = useMemo(() => {
    if (system === 'hijri') {
      const first = hijriMonthStart(selected, adjust);
      return { start: first, length: hijriMonthLength(first, adjust) };
    }
    const date = fromKey(selected);
    return { start: `${selected.slice(0, 7)}-01`, length: new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate() };
  }, [system, selected, adjust]);
  const days = Array.from({ length }, (_, i) => addDays(start, i));
  const hijriStart = toHijri(start, adjust);
  const hijriEnd = toHijri(days[length - 1], adjust);
  const gregorianTitle = formatDate(start, language, { month: 'long', year: 'numeric' });
  const hijriTitle = [...new Set([hijriStart, hijriEnd].map((h) => `${HIJRI_MONTHS[language][h.month - 1]} ${h.year}`))].join(' – ');

  const select = (day: DateKey) => {
    setSelected(day);
    setDraft(null);
  };
  const note = notes[selected] ?? '';
  const text = draft ?? note;
  const saveNote = () => {
    const saved = setNotes((all) => {
      const { [selected]: _old, ...rest } = all;
      return text.trim() ? { ...rest, [selected]: text.trim() } : rest;
    });
    setDraft(null);
    toast(t(saved ? 'calendar.noteSaved' : 'common.notSaved'), saved ? 'success' : 'error');
  };

  return (
    <>
      <PageHeader title={t('nav.calendar')} icon={CalendarDays} sky="dusk" tone="rose">
        <Choice<System> label={t('calendar.system')} value={system} onChange={setSystem}
          options={[{ value: 'gregorian', label: t('calendar.gregorian') }, { value: 'hijri', label: t('calendar.hijri') }]} />
      </PageHeader>
      <div className="grid items-start gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="card tone-rose p-3 sm:p-5">
          <div className="mb-3 flex items-center gap-1">
            <IconButton label={t('calendar.previous')} icon={ChevronLeft} className="rtl:-scale-x-100" onClick={() => select(system === 'hijri' ? hijriMonthStart(addDays(start, -1), adjust) : `${addDays(start, -1).slice(0, 7)}-01`)} />
            <h2 className="min-w-0 flex-1 text-center" aria-live="polite">
              <span className="block text-lg font-bold">{system === 'hijri' ? hijriTitle : gregorianTitle}</span>
              <span className="block text-sm text-muted">{system === 'hijri' ? `${formatDate(start, language, { month: 'long' })} – ${formatDate(days[length - 1], language, { month: 'long', year: 'numeric' })}` : hijriTitle}</span>
            </h2>
            <IconButton label={t('calendar.next')} icon={ChevronRight} className="rtl:-scale-x-100" onClick={() => select(addDays(start, length))} />
          </div>
          <div className="mb-1 grid grid-cols-7 text-center text-sm text-muted" aria-hidden>
            {WEEK.map((day) => <span key={day} className="truncate">{formatDate(day, language, { weekday: 'short' })}</span>)}
          </div>
          <ul className="grid grid-cols-7 gap-1">
            {days.map((day, i) => {
              const hijri = toHijri(day, adjust);
              const events = datesOn(day, adjust);
              const isToday = day === todayKey;
              const main = system === 'hijri' ? hijri.day : fromKey(day).getDate();
              const other = system === 'hijri' ? fromKey(day).getDate() : hijri.day;
              return (
                <li key={day} style={i === 0 ? { gridColumnStart: fromKey(day).getDay() + 1 } : undefined}>
                  <button type="button" onClick={() => select(day)} aria-pressed={day === selected} aria-current={isToday ? 'date' : undefined}
                    aria-label={[formatDate(day, language, { day: 'numeric', month: 'long' }), formatHijri(hijri, language), ...events.map((e) => t(`event.${e.id}`)), log.fasts[day] ? t(`ramadan.${log.fasts[day]}`) : '', notes[day] ? t('calendar.hasNote') : ''].filter(Boolean).join(', ')}
                    className={`tabular relative flex h-14 w-full flex-col items-center justify-center rounded-xl border text-base font-bold transition hover:border-aurora ${isToday ? 'btn-primary text-on-primary' : ''} ${day === selected ? 'border-aurora ring-2 ring-aurora/40' : 'border-transparent'}`}>
                    {main}<span className={`text-xs font-medium ${isToday ? '' : 'text-muted'}`}>{other}</span>
                    <span className="absolute top-1 end-1 flex gap-0.5">
                      {events.length > 0 && <span className="size-2 rounded-full bg-gold" />}
                      {log.fasts[day] === 'fasted' && <span className="size-2 rounded-full bg-success" />}
                      {notes[day] && <span className="size-2 rounded-full bg-violet" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
            <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-gold" />{t('calendar.eventDot')}<span className="ms-2 size-2 rounded-full bg-success" />{t('ramadan.fasted')}<span className="ms-2 size-2 rounded-full bg-violet" />{t('calendar.noteDot')}</span>
            <Button variant="ghost" onClick={() => select(todayKey)}>{t('common.today')}</Button>
          </div>
        </section>

        <div className="space-y-4">
          <Section title={formatDate(selected, language, { weekday: 'long', day: 'numeric', month: 'long' })} tone="gold">
            <p className="font-semibold text-gold">{formatHijri(toHijri(selected, adjust), language)}</p>
            {datesOn(selected, adjust).map((event) => (
              <div key={event.id} className="mt-3 rounded-xl bg-raised/60 p-3">
                <p className="font-bold">{t(`event.${event.id}`)}</p>
                <p className="text-sm">{t(`event.${event.id}Body`)}</p>
                {event.differs && <p className="mt-1 text-sm text-warning">{t('calendar.differs')}</p>}
              </div>
            ))}
            {log.fasts[selected] && <p className="mt-3">{t('ramadan.fasting')}: <span className="font-semibold">{t(`ramadan.${log.fasts[selected]}`)}</span>{log.fastNotes[selected] && ` · ${log.fastNotes[selected]}`}</p>}
            <label htmlFor="day-note" className="mt-4 mb-1 flex items-center gap-2 font-semibold"><NotebookPen size={16} aria-hidden />{t('calendar.note')}</label>
            <textarea id="day-note" rows={3} maxLength={1000} className="field" value={text} onChange={(e) => setDraft(e.target.value)} />
            <div className="mt-2 flex items-center gap-2">
              <Button onClick={saveNote} disabled={draft === null || draft === note}>{t('common.save')}</Button>
              {note && <IconButton label={t('calendar.deleteNote')} icon={Trash2} onClick={async () => {
                if (!(await confirm({ title: t('calendar.deleteNote'), message: t('calendar.deleteConfirm'), action: t('common.remove') }))) return;
                setNotes(({ [selected]: _gone, ...rest }) => rest);
                setDraft(null);
              }} />}
            </div>
            <p className="mt-2 text-sm text-muted">{t('common.onDevice')}</p>
          </Section>
          <Section title={t('home.upcoming')} icon={CalendarHeart} tone="violet">
            <ul className="divide-y divide-line">
              {upcomingDates(todayKey, 5, adjust).map(({ date, event }) => (
                <li key={event.id}><button type="button" onClick={() => select(date)} className="flex min-h-12 w-full items-center justify-between gap-3 py-2 text-start">
                  <span><span className="font-semibold">{t(`event.${event.id}`)}</span><span className="block text-sm text-muted">{formatDate(date, language, { day: 'numeric', month: 'long', year: 'numeric' })}</span></span>
                  <span className="shrink-0 text-sm font-semibold text-gold">{date === todayKey ? t('common.today') : t('common.inDays', { count: daysBetween(todayKey, date) })}</span>
                </button></li>
              ))}
            </ul>
            <div className="mt-3"><Notice>{t('calendar.sighting')}</Notice></div>
          </Section>
        </div>
      </div>
    </>
  );
}
