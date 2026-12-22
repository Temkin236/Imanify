import { useEffect, useState, type FormEvent } from 'react';
import { LocateFixed, MapPin, Search } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useI18n } from '../i18n';
import { locate, matchCities, searchPlaces, type LocationProblem } from '../services/places';
import type { Place } from '../types';
import { Button, Dialog, Notice } from './ui';

/** Three ways to set the place: the device's position, a city, or coordinates. */
export function PlacePicker({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useI18n();
  const { update } = usePreferences();
  const [query, setQuery] = useState('');
  const [remote, setRemote] = useState<Place[]>([]);
  const [searchState, setSearchState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const [locating, setLocating] = useState(false);
  const [problem, setProblem] = useState<LocationProblem | null>(null);
  const [coordinates, setCoordinates] = useState({ latitude: '', longitude: '' });
  const [coordinatesWrong, setCoordinatesWrong] = useState(false);
  const local = matchCities(query);

  useEffect(() => {
    setRemote([]);
    setSearchState('idle');
    if (query.trim().length < 3 || matchCities(query).length > 0) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSearchState('busy');
      searchPlaces(query.trim(), controller.signal)
        .then((places) => { setRemote(places); setSearchState('idle'); })
        .catch(() => { if (!controller.signal.aborted) setSearchState('failed'); });
    }, 400);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const choose = (place: Place) => {
    update({ place });
    setQuery('');
    setProblem(null);
    onClose();
  };

  const useDevice = async () => {
    setLocating(true);
    setProblem(null);
    try {
      choose(await locate(t('place.mine')));
    } catch (reason) {
      setProblem(reason as LocationProblem);
    } finally {
      setLocating(false);
    }
  };

  const useCoordinates = (event: FormEvent) => {
    event.preventDefault();
    const latitude = Number(coordinates.latitude);
    const longitude = Number(coordinates.longitude);
    const valid = coordinates.latitude.trim() !== '' && coordinates.longitude.trim() !== '' &&
      Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    setCoordinatesWrong(!valid);
    if (!valid) return;
    choose({
      name: `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`, latitude, longitude, source: 'manual',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone
    });
  };

  const places = local.length > 0 ? local : remote;
  return (
    <Dialog open={open} onClose={onClose} title={t('place.title')}>
      <div className="space-y-4">
        <Button onClick={useDevice} busy={locating} className="w-full"><LocateFixed size={18} aria-hidden />{t('place.useDevice')}</Button>
        {problem && <Notice kind="warning">{t(`place.${problem}`)}</Notice>}

        <div>
          <label htmlFor="city" className="mb-1 block font-semibold">{t('place.city')}</label>
          <input id="city" type="search" autoComplete="off" className="field" value={query} placeholder={t('place.cityHint')} onChange={(e) => setQuery(e.target.value)} />
        </div>
        {searchState === 'failed' && <Notice kind="warning">{t('place.searchFailed')}</Notice>}
        <ul className="max-h-56 overflow-y-auto" aria-busy={searchState === 'busy'}>
          {places.map((place) => (
            <li key={`${place.name}${place.latitude}`}>
              <button type="button" onClick={() => choose(place)} className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-start hover:bg-raised">
                <MapPin size={16} className="shrink-0 text-aurora" aria-hidden />{place.name}
              </button>
            </li>
          ))}
          {places.length === 0 && searchState !== 'failed' && (
            <li className="flex items-center gap-3 px-3 py-3 text-muted">
              <Search size={16} aria-hidden />{t(searchState === 'busy' ? 'common.loading' : 'place.noCity')}
            </li>
          )}
        </ul>

        <details className="rounded-xl border border-line px-3">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{t('place.coordinates')}</summary>
          <form onSubmit={useCoordinates} className="grid gap-3 pb-3 sm:grid-cols-2">
            <label className="block text-sm font-semibold">{t('place.latitude')}
              <input inputMode="decimal" dir="ltr" className="field mt-1" placeholder="9.03" value={coordinates.latitude} onChange={(e) => setCoordinates({ ...coordinates, latitude: e.target.value })} />
            </label>
            <label className="block text-sm font-semibold">{t('place.longitude')}
              <input inputMode="decimal" dir="ltr" className="field mt-1" placeholder="38.74" value={coordinates.longitude} onChange={(e) => setCoordinates({ ...coordinates, longitude: e.target.value })} />
            </label>
            {coordinatesWrong && <div className="sm:col-span-2"><Notice kind="error">{t('place.badCoordinates')}</Notice></div>}
            <Button type="submit" variant="secondary" className="sm:col-span-2">{t('place.useCoordinates')}</Button>
          </form>
        </details>
      </div>
    </Dialog>
  );
}
