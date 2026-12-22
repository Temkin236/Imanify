import type { ReactNode } from 'react';

const INLINE = /(\*\*[^*\n]+\*\*|`[^`\n]+`|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.startsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.length > 2) return <code key={i} className="rounded bg-raised px-1">{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https?:[^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noreferrer" className="font-semibold text-aurora underline">{link[1]}</a>;
    if (part.startsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

function isArabic(text: string): boolean {
  const letters = text.match(/\p{L}/gu) ?? [];
  return letters.length > 0 && letters.filter((c) => /[\u0600-\u06ff]/.test(c)).length > letters.length / 2;
}

const BULLET = /^\s*[-•*]\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;

/**
 * The part of Markdown that assistant answers use. It builds React elements and
 * never HTML strings, so an answer cannot inject markup into the page.
 */
export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const list = [BULLET, NUMBER].find((pattern) => pattern.test(lines[i]));
    if (list) {
      const items: string[] = [];
      while (i < lines.length && list.test(lines[i])) items.push(lines[i++].replace(list, ''));
      i--;
      const Tag = list === NUMBER ? 'ol' : 'ul';
      blocks.push(
        <Tag key={i} className={`space-y-1 ps-5 ${list === NUMBER ? 'list-decimal' : 'list-disc'}`}>
          {items.map((item, n) => <li key={n}>{inline(item)}</li>)}
        </Tag>
      );
    } else if (/^#{1,6}\s/.test(line) || /^\*\*[^*]+\*\*:?$/.test(line)) {
      blocks.push(<h3 key={i} className="pt-1 font-bold text-aurora">{inline(line.replace(/^#+\s*/, '').replace(/^\*\*|\*\*:?$/g, ''))}</h3>);
    } else if (/^(-{3,}|\*{3,})$/.test(line)) {
      blocks.push(<hr key={i} className="border-line" />);
    } else if (isArabic(line)) {
      blocks.push(<p key={i} lang="ar" dir="rtl" className="font-arabic text-2xl leading-loose">{inline(line.replace(/^>\s*/, ''))}</p>);
    } else if (line.startsWith('>')) {
      blocks.push(<blockquote key={i} className="border-s-2 border-violet ps-3">{inline(line.replace(/^>\s*/, ''))}</blockquote>);
    } else {
      blocks.push(<p key={i}>{inline(line)}</p>);
    }
  }
  return <div dir="auto" className="space-y-3 break-words">{blocks}</div>;
}
