import { usePreferences } from '../context/PreferencesContext';
import { useI18n } from '../i18n';
import { METHODS, type MethodId, type School } from '../services/prayerTimes';

export function PrayerMethod() {
  const { t } = useI18n();
  const { prefs, update } = usePreferences();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm font-semibold">{t('prayer.method')}
        <select className="field mt-1" value={prefs.method} onChange={(e) => update({ method: Number(e.target.value) as MethodId })}>
          {Object.keys(METHODS).map((id) => <option key={id} value={id}>{t(`method.${Number(id) as MethodId}`)}</option>)}
        </select>
      </label>
      <label className="block text-sm font-semibold">{t('prayer.school')}
        <select className="field mt-1" value={prefs.school} onChange={(e) => update({ school: e.target.value as School })}>
          <option value="standard">{t('prayer.standard')}</option>
          <option value="hanafi">{t('prayer.hanafi')}</option>
        </select>
      </label>
    </div>
  );
}
