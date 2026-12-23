import { ExternalLink } from 'lucide-react';

export function SourceLink({ source, grade, url }: { source: string; grade?: string; url: string }) {
  return (
    <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-aurora">
      <bdi>{source}{grade && ` · ${grade}`}</bdi><ExternalLink size={14} aria-hidden />
    </a>
  );
}
