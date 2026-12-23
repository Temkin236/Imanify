import { ExternalLink, Info, Library, MoonStar } from 'lucide-react';
import { Mark } from '../components/Brand';
import { Credit } from '../components/layout/AppShell';
import { PageHeader, Section } from '../components/ui';
import { REPOSITORY_URL } from '../config';
import { useI18n } from '../i18n';

const SOURCES = [
  ['alquran.cloud', 'https://alquran.cloud/api'], ['Aladhan', 'https://aladhan.com/prayer-times-api'],
  ['Open-Meteo', 'https://open-meteo.com'], ['quran-json (CC BY 4.0)', 'https://github.com/risan/quran-json'],
  ['sunnah.com', 'https://sunnah.com']
];

export default function AboutPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t('nav.about')} icon={Info} sky="day" />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Section title="Imanify" icon={MoonStar} tone="gold">
          <div className="flex items-center gap-4"><Mark size={56} /><p>{t('auth.about')}</p></div>
          <div className="mt-4 border-t border-line pt-4"><Credit /></div>
          <a href={REPOSITORY_URL} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-aurora">{t('about.source')}<ExternalLink size={16} aria-hidden /></a>
        </Section>
        <Section title={t('about.sources')} icon={Library} tone="sapphire">
          <p>{t('about.sourcesBody')}</p>
          <ul className="mt-3">
            {SOURCES.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-semibold text-aurora">{name}<ExternalLink size={14} aria-hidden /></a></li>)}
          </ul>
          <p className="mt-3 text-sm text-muted">{t('about.limits')}</p>
        </Section>
      </div>
    </>
  );
}
