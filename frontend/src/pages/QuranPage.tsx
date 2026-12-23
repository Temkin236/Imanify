import { useState } from 'react';
import { Bookmark, BookOpen, Search, Trash2 } from 'lucide-react';
import { SurahReader } from '../components/quran/SurahReader';
import { Choice, Empty, IconButton, Loading, Notice, PageHeader, Section, useFeedback, type Tone } from '../components/ui';
import { useWorship } from '../context/WorshipContext';
import { JUZ_STARTS } from '../data/juz';
import { useI18n } from '../i18n';
import { Link, useRouter } from '../lib/router';
import { isAyah, searchSurahs, surahInfo } from '../services/quran';

const LIST_TONES: Tone[] = ['aurora', 'sapphire', 'violet', 'rose', 'gold', 'success'];
const toneOf = (index: number) => LIST_TONES[index % LIST_TONES.length];

type View = 'surah' | 'juz' | 'bookmarks';

export default function QuranPage() {
  const { params } = useRouter();
  const surah = Number(params.get('surah'));
  const ayah = Number(params.get('ayah'));
  if (isAyah(surah, 1)) {
    return (
      <SurahReader key={surah} surahId={surah} startAyah={isAyah(surah, ayah) ? ayah : null} startPlaying={params.get('play') === '1'} />
    );
  }
  return <Library view={(params.get('view') as View) || 'surah'} />;
}

function Library({ view }: { view: View }) {
  const { t } = useI18n();
  const { navigate } = useRouter();
  const { lastRead } = useWorship();
  return (
    <>
      <PageHeader title={t('nav.quran')} subtitle={t('quran.subtitle')} icon={BookOpen} sky="day" tone="gold" />
      {lastRead && (
        <Link to="quran" params={{ surah: lastRead.surah, ayah: lastRead.ayah }} className="card lift tone-gold mb-4 flex min-h-20 items-center gap-4 p-4">
          <span className="badge badge-solid size-11"><BookOpen size={22} aria-hidden /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm">{t('home.continue')}</span>
            <span className="font-bold">{surahInfo(lastRead.surah).latin} · {t('quran.ayahOf', { ayah: lastRead.ayah, total: surahInfo(lastRead.surah).ayahs })}</span>
          </span>
        </Link>
      )}
      <Choice<View> label={t('quran.view')} value={view}
        options={[{ value: 'surah', label: t('quran.surahs') }, { value: 'juz', label: t('quran.juz') }, { value: 'bookmarks', label: t('quran.bookmarks') }]}
        onChange={(next) => navigate('quran', next === 'surah' ? {} : { view: next }, { replace: true })} />
      <div className="mt-3">
        {view === 'juz' ? <JuzList /> : view === 'bookmarks' ? <BookmarkList /> : <SurahList />}
      </div>
    </>
  );
}

function SurahList() {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const found = searchSurahs(query);
  return (
    <>
      <label htmlFor="surah-search" className="sr-only">{t('quran.search')}</label>
      <input id="surah-search" type="search" className="field mb-3" value={query} placeholder={t('quran.search')} onChange={(e) => setQuery(e.target.value)} />
      {found.length === 0 && <Empty icon={Search} title={t('search.none')} />}
      <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
        {found.map((s) => (
          <li key={s.id}>
            <Link to="quran" params={{ surah: s.id }} className={`card lift flex min-h-18 items-center gap-3 p-3 tone-${toneOf(s.id)}`}>
              <span className="badge tabular size-10 font-bold">{s.id}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{s.latin}</span>
                <span className="block text-sm text-muted">{s.meaning} · {t('quran.ayahs', { count: s.ayahs })}</span>
              </span>
              <span lang="ar" className="shrink-0 font-arabic text-xl">{s.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function JuzList() {
  const { t } = useI18n();
  return (
    <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
      {JUZ_STARTS.map(([surah, ayah], i) => (
        <li key={i}>
          <Link to="quran" params={{ surah, ayah }} className={`card lift flex min-h-16 items-center gap-3 p-3 tone-${toneOf(i)}`}>
            <span className="badge tabular size-10 font-bold">{i + 1}</span>
            <span><span className="block font-bold">{t('quran.juzNumber', { number: i + 1 })}</span><span className="text-sm text-muted">{t('quran.startsAt', { place: `${surahInfo(surah).latin} ${surah}:${ayah}` })}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BookmarkList() {
  const { t } = useI18n();
  const { bookmarks, bookmarksState, removeBookmark, reload } = useWorship();
  const { confirm, toast } = useFeedback();
  if (bookmarksState === 'loading' && bookmarks.length === 0) return <Loading />;
  return (
    <Section title={t('quran.bookmarks')} icon={Bookmark} tone="gold">
      {bookmarksState === 'error' && <Notice kind="warning" onRetry={reload}>{t('quran.bookmarksOffline')}</Notice>}
      {bookmarks.length === 0 && bookmarksState === 'ready' && <Empty icon={Bookmark} title={t('quran.noBookmarks')}>{t('quran.noBookmarksHint')}</Empty>}
      <ul className="divide-y divide-line">
        {bookmarks.map((b) => {
          const place = `${surahInfo(b.surah).latin} ${b.surah}:${b.ayah}`;
          return (
            <li key={place} className="flex items-center gap-2 py-2">
              <Link to="quran" params={{ surah: b.surah, ayah: b.ayah }} className="min-w-0 flex-1 py-2">
                <span className="font-semibold">{place}</span>
                {b.note && <span className="block text-sm break-words text-muted">{b.note}</span>}
              </Link>
              <IconButton label={t('quran.removeBookmark')} icon={Trash2} onClick={async () => {
                if (!(await confirm({ title: t('quran.removeBookmark'), message: t('quran.removeConfirm', { place }), action: t('common.remove') }))) return;
                await removeBookmark(b.surah, b.ayah).then(() => toast(t('quran.removed')), () => toast(t('common.notSaved'), 'error'));
              }} />
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
