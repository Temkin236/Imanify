import { useState } from 'react';
import { MapPin } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useWorship } from '../context/WorshipContext';
import { useI18n } from '../i18n';
import { Notice } from './ui';
import { PlacePicker } from './PlacePicker';

/** Says which place and method the times are for, and how they were worked out. */
export function PlaceBar() {
  const { t } = useI18n();
  const { prefs } = usePreferences();
  const { schedule } = useWorship();
  const [picking, setPicking] = useState(false);
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setPicking(true)} className="flex min-h-11 w-full items-center gap-2 rounded-xl text-start text-sm">
        <MapPin size={18} className="shrink-0 text-aurora" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="font-semibold">{prefs.place.name}</span>
          <span className="block text-muted">{t(`method.${prefs.method}`)}</span>
        </span>
        <span className="font-semibold text-aurora">{t('place.change')}</span>
      </button>
      {prefs.place.source === 'default' && <Notice>{t('place.isDefault')}</Notice>}
      {schedule.status === 'ready' && schedule.source === 'device' && (
        <Notice kind="warning" onRetry={schedule.retry}>{t('prayer.calculated')}</Notice>
      )}
      <PlacePicker open={picking} onClose={() => setPicking(false)} />
    </div>
  );
}
