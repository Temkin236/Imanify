import { useState, type FormEvent } from 'react';
import { HandCoins, HeartHandshake, NotebookText, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePreferences } from '../../context/PreferencesContext';
import { useWorship } from '../../context/WorshipContext';
import { useI18n } from '../../i18n';
import { formatDate, LOCALES } from '../../lib/dates';
import { useStored, userKey } from '../../lib/storage';
import { HIJRI_MONTHS, hijriMonthStart, toHijri } from '../../services/hijri';
import { charityTotals, type CharityEntry } from '../../services/worshipLog';
import { Button, Choice, Empty, IconButton, Notice, Section, useFeedback } from '../ui';

const KINDS: CharityEntry['kind'][] = ['sadaqah', 'zakat', 'fitr'];
const CURRENCIES = ['ETB', 'USD', 'EUR', 'GBP', 'SAR', 'AED', 'KES', 'DJF', 'SDG', 'EGP', 'TRY', 'INR', 'PKR', 'IDR', 'MYR', 'CAD', 'AUD', 'SEK', 'NOK', 'CHF'];
const SHOWN = 50;

/** A private record of giving. The app moves no money and asks for no payment details. */
export function CharityView() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { prefs: { hijriAdjust } } = usePreferences();
  const { schedule: { todayKey } } = useWorship();
  const { toast, confirm } = useFeedback();
  const [entries, setEntries] = useStored<CharityEntry[]>(userKey(user.id, 'charity'), []);
  const [currency, setCurrency] = useStored(userKey(user.id, 'currency'), 'ETB');
  const [kind, setKind] = useState<CharityEntry['kind']>('sadaqah');
  const [date, setDate] = useState(todayKey);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const money = (value: number, code: string) =>
    new Intl.NumberFormat(LOCALES[language], { style: 'currency', currency: code, currencyDisplay: 'code', maximumFractionDigits: 2 }).format(value);
  const monthStart = hijriMonthStart(todayKey, hijriAdjust);
  const thisMonth = entries.filter((e) => e.date >= monthStart);
  const totals = charityTotals(thisMonth);

  const add = (event: FormEvent) => {
    event.preventDefault();
    const entry: CharityEntry = {
      id: crypto.randomUUID(), date, kind, ...(amount && { amount: Number(amount), currency }), ...(note.trim() && { note: note.trim() })
    };
    if (!setEntries((all) => [...all, entry].sort((a, b) => b.date.localeCompare(a.date)))) return toast(t('common.notSaved'), 'error');
    setAmount('');
    setNote('');
    toast(t('charity.added'));
  };
  const remove = async (entry: CharityEntry) => {
    if (await confirm({ title: t('charity.remove'), message: t('charity.removeConfirm'), action: t('common.remove') })) {
      setEntries((all) => all.filter((e) => e.id !== entry.id));
    }
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Section title={t('charity.add')} icon={HandCoins} tone="rose">
        <Notice>{t('charity.privacy')}</Notice>
        <form onSubmit={add} className="mt-4 space-y-4">
          <Choice label={t('charity.kind')} value={kind} onChange={setKind} options={KINDS.map((value) => ({ value, label: t(`charity.${value}`) }))} />
          <div>
            <label htmlFor="charity-date" className="mb-1 block font-semibold">{t('charity.date')}</label>
            <input id="charity-date" type="date" required max={todayKey} className="field" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <div className="min-w-0 flex-1">
              <label htmlFor="charity-amount" className="mb-1 block font-semibold">{t('charity.amount')}</label>
              <input id="charity-amount" type="number" inputMode="decimal" min="0.01" max="1000000000" step="0.01" className="field" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label htmlFor="charity-currency" className="mb-1 block font-semibold">{t('charity.currency')}</label>
              <select id="charity-currency" className="field" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                {CURRENCIES.map((code) => <option key={code}>{code}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="charity-note" className="mb-1 block font-semibold">{t('charity.note')}</label>
            <input id="charity-note" maxLength={200} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">{t('charity.save')}</Button>
        </form>
      </Section>

      <Section title={t('charity.log')} icon={NotebookText} tone="gold">
        {entries.length === 0 ? <Empty icon={HeartHandshake} title={t('charity.empty')}>{t('ramadan.encourage')}</Empty> : <>
          <p className="font-semibold">{t('charity.month', { month: HIJRI_MONTHS[language][toHijri(todayKey, hijriAdjust).month - 1], count: thisMonth.length })}</p>
          {totals.length > 0 && <p className="tabular text-xl font-bold text-gold">{totals.map(([code, total]) => money(total, code)).join(' + ')}</p>}
          <ul className="mt-3 divide-y divide-line">
            {entries.slice(0, SHOWN).map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-2 py-2">
                <div className="min-w-0">
                  <p className="font-semibold">{t(`charity.${entry.kind}`)}{entry.amount !== undefined && entry.currency && <span className="tabular ms-2 text-gold">{money(entry.amount, entry.currency)}</span>}</p>
                  <p className="text-sm break-words text-muted">{formatDate(entry.date, language, { day: 'numeric', month: 'long', year: 'numeric' })}{entry.note && ` · ${entry.note}`}</p>
                </div>
                <IconButton label={t('charity.remove')} icon={Trash2} onClick={() => void remove(entry)} />
              </li>
            ))}
          </ul>
          {entries.length > SHOWN && <p className="mt-2 text-sm text-muted">{t('charity.more', { count: entries.length - SHOWN })}</p>}
        </>}
      </Section>
    </div>
  );
}
