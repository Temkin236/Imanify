import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft, ArrowRight, Bookmark, Loader2, Maximize2, Minimize2, Minus, NotebookPen, Pause, Play, Plus, Repeat, Repeat1,
  Share2, SkipBack, SkipForward, X
} from 'lucide-react';
import { usePreferences, type Translation } from '../../context/PreferencesContext';
import { useWorship } from '../../context/WorshipContext';
import { useI18n } from '../../i18n';
import { hrefFor, Link, useRouter } from '../../lib/router';
import { fetchSurah, isAyah, surahInfo, type Ayah } from '../../services/quran';
import { Skyline, Stars } from '../Sky';
import { Button, Choice, Dialog, IconButton, Loading, Notice, useFeedback } from '../ui';
import { useAyahAudio, type Repeat as RepeatMode } from './useAyahAudio';

const NEXT_REPEAT: Record<RepeatMode, RepeatMode> = { off: 'ayah', ayah: 'surah', surah: 'off' };
const SCALES = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.8];

function scrollToAyah(number: number, behavior: ScrollBehavior): void {
  document.getElementById(`ayah-${number}`)?.scrollIntoView({ block: 'start', behavior });
}

export function SurahReader({ surahId, startAyah, startPlaying }: {
  surahId: number; startAyah: number | null; startPlaying: boolean;
}) {
  const { t } = useI18n();
  const { navigate } = useRouter();
  const { toast } = useFeedback();
  const { prefs, update } = usePreferences();
  const { bookmarks, saveBookmark, removeBookmark, setLastRead } = useWorship();
  const surah = surahInfo(surahId);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [focused, setFocused] = useState(false);
  const [goTo, setGoTo] = useState('');
  const [noteFor, setNoteFor] = useState<number | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const audio = useAyahAudio(ayahs, useCallback(() => toast(t('quran.audioFailed'), 'error'), [toast, t]));

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetchSurah(surahId, controller.signal)
      .then(setAyahs)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [surahId, attempt]);

  useEffect(() => {
    if (ayahs.length === 0) return;
    if (startAyah) scrollToAyah(startAyah, 'instant');
    else window.scrollTo(0, 0);
    if (startPlaying) audio.play(startAyah ?? 1);
  }, [ayahs, startAyah]);

  useEffect(() => {
    if (audio.current) scrollToAyah(audio.current, 'smooth');
  }, [audio.current]);

  // The verse that stays in the middle of the screen becomes the "continue reading" place.
  useEffect(() => {
    if (ayahs.length === 0 || !list.current) return;
    let timer = 0;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find((entry) => entry.isIntersecting);
      if (!visible) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setLastRead(surahId, Number((visible.target as HTMLElement).dataset.ayah)), 1500);
    }, { rootMargin: '-45% 0px -50% 0px' });
    list.current.querySelectorAll('[data-ayah]').forEach((element) => observer.observe(element));
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [ayahs, surahId, setLastRead]);

  const submitGoTo = (event: FormEvent) => {
    event.preventDefault();
    const number = Number(goTo);
    if (!isAyah(surahId, number)) return toast(t('quran.noSuchAyah', { total: surah.ayahs }), 'error');
    navigate('quran', { surah: surahId, ayah: number }, { replace: true });
    scrollToAyah(number, 'smooth');
  };

  const toggleBookmark = async (number: number, saved: boolean) => {
    try {
      if (saved) await removeBookmark(surahId, number);
      else await saveBookmark(surahId, number, null);
      toast(t(saved ? 'quran.removed' : 'quran.saved'));
    } catch {
      toast(t('common.notSaved'), 'error');
    }
  };

  const share = async (ayah: Ayah) => {
    const url = window.location.origin + hrefFor('quran', { surah: surahId, ayah: ayah.number });
    const text = `${ayah.arabic}\n\n${ayah.english}\n\n${surah.latin} ${surahId}:${ayah.number}`;
    try {
      if (navigator.share) await navigator.share({ text, url });
      else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast(t('common.copied'));
      }
    } catch (error) {
      if ((error as DOMException).name !== 'AbortError') toast(t('common.copyFailed'), 'error');
    }
  };

  const scaleIndex = SCALES.indexOf(prefs.quranScale);
  const setScale = (step: number) => update({ quranScale: SCALES[Math.min(SCALES.length - 1, Math.max(0, scaleIndex + step))] ?? 1 });
  const showEnglish = prefs.translation === 'en' || prefs.translation === 'both';
  const showAmharic = prefs.translation === 'am' || prefs.translation === 'both';
  const RepeatIcon = audio.repeat === 'ayah' ? Repeat1 : Repeat;
  const editing = bookmarks.find((b) => b.surah === surahId && b.ayah === noteFor);

  return (
    <article>
      <header className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <Link to="quran" className="inline-flex min-h-11 items-center gap-2 font-semibold text-aurora"><ArrowLeft size={18} className="rtl:-scale-x-100" aria-hidden />{t('quran.allSurahs')}</Link>
          <IconButton label={t(focused ? 'quran.showTools' : 'quran.focus')} icon={focused ? Minimize2 : Maximize2} active={focused} onClick={() => setFocused(!focused)} />
        </div>
        <div className="hero mt-2 p-6 pb-8 text-center">
          <Stars />
          <Skyline />
          <p lang="ar" className="font-arabic text-4xl">{surah.name}</p>
          <h1 className="mt-2 text-2xl font-bold">{surahId}. {surah.latin}</h1>
          <p className="text-sm">{surah.meaning} · {t(surah.type === 'meccan' ? 'quran.meccan' : 'quran.medinan')} · {t('quran.ayahs', { count: surah.ayahs })}</p>
        </div>
      </header>

      {!focused && (
        <div className="card mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 p-3">
          <Choice<Translation> label={t('quran.translation')} value={prefs.translation} onChange={(translation) => update({ translation })}
            options={[{ value: 'en', label: 'English' }, { value: 'am', label: 'አማርኛ' }, { value: 'both', label: t('quran.both') }, { value: 'none', label: t('quran.arabicOnly') }]} />
          <div className="flex items-center" role="group" aria-label={t('quran.textSize')}>
            <IconButton label={t('quran.smaller')} icon={Minus} disabled={scaleIndex <= 0} onClick={() => setScale(-1)} />
            <span lang="ar" className="font-arabic text-xl" aria-hidden>ع</span>
            <IconButton label={t('quran.larger')} icon={Plus} disabled={scaleIndex >= SCALES.length - 1} onClick={() => setScale(1)} />
          </div>
          <form onSubmit={submitGoTo} className="flex items-center gap-2">
            <label htmlFor="go-to" className="text-sm font-semibold">{t('quran.goTo')}</label>
            <input id="go-to" inputMode="numeric" className="field w-20" value={goTo} placeholder={`1–${surah.ayahs}`} onChange={(e) => setGoTo(e.target.value)} />
            <Button type="submit" variant="secondary">{t('quran.go')}</Button>
          </form>
        </div>
      )}

      {failed && <Notice kind="error" onRetry={() => setAttempt((n) => n + 1)}>{t(navigator.onLine ? 'quran.failed' : 'quran.notSavedOffline')}</Notice>}
      {!failed && ayahs.length === 0 && <Loading lines={5} />}

      {ayahs[0]?.opening && <p lang="ar" className="quran-text mb-4 text-3xl" style={{ textAlign: 'center' }}>{ayahs[0].opening}</p>}
      <ol ref={list} className="space-y-3">
        {ayahs.map((ayah) => {
          const saved = bookmarks.some((b) => b.surah === surahId && b.ayah === ayah.number);
          const playing = audio.current === ayah.number;
          return (
            <li key={ayah.number} id={`ayah-${ayah.number}`} data-ayah={ayah.number} className={`ayah card p-4 sm:p-5 ${playing ? 'border-aurora' : ''}`}>
              {!focused && (
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="tabular rounded-lg bg-raised px-2.5 py-1 text-sm font-bold text-aurora">{surahId}:{ayah.number}</span>
                  <div className="flex">
                    <IconButton label={t(playing && audio.state === 'playing' ? 'quran.pause' : 'quran.playAyah', { ayah: ayah.number })}
                      icon={playing && audio.state === 'playing' ? Pause : Play} active={playing} onClick={() => (playing ? audio.toggle() : audio.play(ayah.number))} />
                    <IconButton label={t(saved ? 'quran.removeBookmark' : 'quran.addBookmark')} aria-pressed={saved} icon={Bookmark} active={saved} filled={saved} onClick={() => void toggleBookmark(ayah.number, saved)} />
                    <IconButton label={t('quran.note')} icon={NotebookPen} onClick={() => setNoteFor(ayah.number)} />
                    <IconButton label={t('quran.share')} icon={Share2} onClick={() => void share(ayah)} />
                  </div>
                </div>
              )}
              <p lang="ar" className="quran-text" style={{ fontSize: `${1.85 * prefs.quranScale}rem` }}>{ayah.arabic}</p>
              {showEnglish && <p lang="en" dir="ltr" className="mt-3">{ayah.english}</p>}
              {showAmharic && (ayah.amharic
                ? <p lang="am" dir="ltr" className="mt-3">{ayah.amharic}</p>
                : <p className="mt-3 text-sm text-muted">{t('quran.noAmharic')}</p>)}
            </li>
          );
        })}
      </ol>

      {ayahs.length > 0 && <>
        <p className="mt-4 text-sm text-muted">{t('quran.credits')}</p>
        <nav aria-label={t('quran.otherSurahs')} className="mt-4 flex flex-wrap justify-between gap-2">
          {surahId > 1 && <Link to="quran" params={{ surah: surahId - 1 }} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold"><ArrowLeft size={18} className="rtl:-scale-x-100" aria-hidden />{surahInfo(surahId - 1).latin}</Link>}
          {surahId < 114 && <Link to="quran" params={{ surah: surahId + 1 }} className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-4 font-semibold">{surahInfo(surahId + 1).latin}<ArrowRight size={18} className="rtl:-scale-x-100" aria-hidden /></Link>}
        </nav>
        <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 mt-4 lg:bottom-4">
          <div role="group" aria-label={t('quran.player')} className="card mx-auto flex max-w-md items-center justify-between gap-1 bg-raised p-2">
            <span className="tabular min-w-0 flex-1 truncate ps-2 text-sm font-semibold">{audio.current ? `${surah.latin} ${audio.current}` : 'Mishary Alafasy'}</span>
            <IconButton label={t('quran.previous')} icon={SkipBack} className="rtl:-scale-x-100" disabled={(audio.current ?? 1) <= 1} onClick={() => audio.play(audio.current! - 1)} />
            <button type="button" onClick={audio.toggle} aria-label={t(audio.state === 'playing' ? 'quran.pause' : 'quran.play')}
              className="flex size-12 shrink-0 items-center justify-center rounded-full btn-primary text-on-primary">
              {audio.state === 'loading' ? <Loader2 className="animate-spin" aria-hidden /> : audio.state === 'playing' ? <Pause aria-hidden /> : <Play aria-hidden />}
            </button>
            <IconButton label={t('quran.next')} icon={SkipForward} className="rtl:-scale-x-100" disabled={(audio.current ?? 0) >= surah.ayahs} onClick={() => audio.play((audio.current ?? 0) + 1)} />
            <IconButton label={t(`quran.repeat.${audio.repeat}`)} icon={RepeatIcon} active={audio.repeat !== 'off'} onClick={() => audio.setRepeat(NEXT_REPEAT[audio.repeat])} />
            {audio.current !== null && <IconButton label={t('quran.stop')} icon={X} onClick={audio.stop} />}
          </div>
        </div>
      </>}

      <NoteDialog
        key={noteFor} open={noteFor !== null} title={t('quran.noteTitle', { place: `${surah.latin} ${surahId}:${noteFor}` })}
        initial={editing?.note ?? ''} onClose={() => setNoteFor(null)}
        onSave={async (note) => {
          await saveBookmark(surahId, noteFor!, note || null);
          setNoteFor(null);
          toast(t('quran.noteSaved'));
        }}
      />
    </article>
  );
}

function NoteDialog({ open, title, initial, onClose, onSave }: {
  open: boolean; title: string; initial: string; onClose: () => void; onSave: (note: string) => Promise<void>;
}) {
  const { t } = useI18n();
  const [note, setNote] = useState(initial);
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle');
  const save = async () => {
    setState('busy');
    await onSave(note.trim()).catch(() => setState('failed'));
  };
  return (
    <Dialog open={open} onClose={onClose} title={title} footer={<>
      <Button variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
      <Button busy={state === 'busy'} onClick={save}>{t('common.save')}</Button>
    </>}>
      <label htmlFor="note" className="mb-2 block text-sm text-muted">{t('quran.noteHint')}</label>
      <textarea id="note" data-autofocus rows={5} maxLength={2000} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      {state === 'failed' && <div className="mt-3"><Notice kind="error">{t('common.notSaved')}</Notice></div>}
    </Dialog>
  );
}
