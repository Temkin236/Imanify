import { useEffect, useId, useState } from 'react';
import { useI18n } from '../i18n';
import { isAyah, SURAHS, surahInfo } from '../services/quran';
import type { Place } from '../services/worshipLog';

/** Chooses one ayah. Numbers that do not exist in the surah are never passed on. */
export function AyahPicker({ label, value, onChange }: { label: string; value: Place; onChange: (place: Place) => void }) {
  const { t, language } = useI18n();
  const id = useId();
  const [text, setText] = useState(String(value.ayah));
  useEffect(() => setText(String(value.ayah)), [value.surah, value.ayah]);
  const total = surahInfo(value.surah).ayahs;
  const valid = isAyah(value.surah, Number(text));
  return (
    <fieldset>
      <legend className="mb-1 font-semibold">{label}</legend>
      <div className="flex gap-2">
        <label htmlFor={`${id}-surah`} className="sr-only">{t('quran.surah')}</label>
        <select id={`${id}-surah`} className="field min-w-0 flex-1" value={value.surah} onChange={(e) => onChange({ surah: Number(e.target.value), ayah: 1 })}>
          {SURAHS.map((s) => <option key={s.id} value={s.id}>{s.id}. {language === 'ar' ? s.name : s.latin}</option>)}
        </select>
        <label htmlFor={`${id}-ayah`} className="sr-only">{t('quran.ayah')}</label>
        <input id={`${id}-ayah`} type="number" inputMode="numeric" min={1} max={total} className="field w-24" value={text} aria-invalid={!valid}
          aria-describedby={valid ? undefined : `${id}-error`}
          onChange={(e) => {
            setText(e.target.value);
            const ayah = Number(e.target.value);
            if (isAyah(value.surah, ayah)) onChange({ surah: value.surah, ayah });
          }} />
      </div>
      {!valid && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{t('quran.noSuchAyah', { total })}</p>}
    </fieldset>
  );
}
