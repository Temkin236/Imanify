import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  BookOpen, Copy, ExternalLink, History, MessageCircle, Mic, RefreshCw, SendHorizontal, Square, SquarePen, Trash2, Volume2
} from 'lucide-react';
import { Markdown } from '../components/chat/Markdown';
import { Dialog, Empty, IconButton, Loading, Notice, useFeedback } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useDictation } from '../hooks/useDictation';
import { useI18n, type MessageKey } from '../i18n';
import { formatDate, toKey } from '../lib/dates';
import { useRouter } from '../lib/router';
import { useStored, userKey } from '../lib/storage';
import { api, ApiError, type ChatAnswer, type ConversationSummary } from '../services/api';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  /** Only present on answers from this visit. The server stores the text alone. */
  answer?: ChatAnswer;
  /** The person pressed stop, so this is only the first part. */
  stopped?: boolean;
}

const STARTERS: MessageKey[] = ['chat.anxious', 'chat.grateful', 'chat.sad', 'chat.guidance'];
const MAX_LENGTH = 5000;
const newId = () => crypto.randomUUID();

export default function ChatPage() {
  const { t, language } = useI18n();
  const { user } = useAuth();
  const { params, navigate } = useRouter();
  const { toast, confirm } = useFeedback();
  const [conversationId, setConversationId] = useStored(userKey(user.id, 'conversation'), '');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(Boolean(conversationId));
  const [loadFailed, setLoadFailed] = useState(false);
  /** The answer as far as it is written, or null when none is being written. */
  const [writing, setWriting] = useState<string | null>(null);
  const busy = writing !== null;
  const [failure, setFailure] = useState<{ text: string; message: string } | null>(null);
  const [draft, setDraft] = useState(params.get('ask') ?? '');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  /** A conversation started here is already on screen, so it must not be loaded over. */
  const startedHere = useRef('');
  const request = useRef<AbortController | null>(null);

  const addDictation = useCallback((text: string) => setDraft((d) => (d ? `${d} ${text}` : text)), []);
  const dictation = useDictation(language, addDictation, useCallback(() => toast(t('chat.voiceFailed'), 'error'), [toast, t]));

  useEffect(() => {
    if (!conversationId || conversationId === startedHere.current) return;
    let active = true;
    setLoading(true);
    setLoadFailed(false);
    api.messages(conversationId)
      .then(({ messages: saved }) => {
        if (active) setMessages(saved.flatMap((m) => (m.role === 'system' ? [] : [{ role: m.role, content: m.content }])));
      })
      .catch(() => { if (active) setLoadFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [conversationId, attempt]);

  useEffect(() => {
    if (messages.length > 0 || busy) end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }, [messages, busy]);
  useEffect(() => {
    // Follows the text while it grows, unless the person has scrolled up to read.
    const bottom = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
    if (writing && bottom < 240) end.current?.scrollIntoView({ block: 'end' });
  }, [writing]);
  useEffect(() => () => {
    request.current?.abort();
    window.speechSynthesis?.cancel();
  }, []);

  const ask = async (question: string, isRetry = false) => {
    const text = question.trim();
    if (!text || busy) return;
    const id = conversationId || newId();
    if (!conversationId) {
      startedHere.current = id;
      setConversationId(id);
    }
    if (params.has('ask')) navigate('chat', {}, { replace: true });
    if (!isRetry) setMessages((all) => [...all, { role: 'user', content: text }]);
    setDraft('');
    setFailure(null);
    setWriting('');
    const control = new AbortController();
    request.current = control;
    let written = '';
    try {
      const answer = await api.ask(id, text, (part) => {
        written += part;
        if (!control.signal.aborted) setWriting(written);
      }, control.signal);
      setMessages((all) => [...all, { role: 'assistant', content: written, answer }]);
    } catch (error) {
      if (control.signal.aborted) {
        // Leaving for another conversation also ends the request. Then nothing is shown here.
        if (request.current !== control) return;
        if (written.trim()) setMessages((all) => [...all, { role: 'assistant', content: written, stopped: true }]);
        else setFailure({ text, message: t('chat.stoppedEarly') });
        return;
      }
      const status = error instanceof ApiError ? error.status : 0;
      setFailure({ text, message: t(status === 0 ? 'chat.offline' : error instanceof ApiError && error.code === 'daily_limit' ? 'chat.dailyLimit' : status === 429 ? 'chat.tooMany' : written ? 'chat.interrupted' : 'chat.failed') });
    } finally {
      if (request.current === control) {
        request.current = null;
        setWriting(null);
      }
    }
  };

  const open = (id: string) => {
    startedHere.current = '';
    const running = request.current;
    request.current = null;
    running?.abort();
    setWriting(null);
    setMessages([]);
    setFailure(null);
    setLoadFailed(false);
    setLoading(Boolean(id));
    setConversationId(id);
    setHistoryOpen(false);
  };

  const clear = async () => {
    if (!(await confirm({ title: t('chat.delete'), message: t('chat.deleteConfirm'), action: t('chat.delete') }))) return;
    try {
      await api.deleteConversation(conversationId);
    } catch (error) {
      // 404 means the server never stored it, so there is nothing left to delete.
      if (!(error instanceof ApiError && error.status === 404)) return toast(t('chat.deleteFailed'), 'error');
    }
    open('');
    toast(t('chat.deleted'));
  };

  const copy = (text: string) =>
    navigator.clipboard.writeText(text).then(() => toast(t('common.copied')), () => toast(t('common.copyFailed'), 'error'));

  const speak = (text: string) => {
    if (window.speechSynthesis.speaking) return window.speechSynthesis.cancel();
    // Arabic lines are left out: a synthetic voice should not read Quran.
    const speech = new SpeechSynthesisUtterance(text.split('\n').filter((l) => !/[\u0600-\u06ff]{3}/.test(l)).join('\n').replace(/[*#>`]/g, ''));
    window.speechSynthesis.speak(speech);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(draft);
  };
  const onKey = (event: KeyboardEvent) => {
    const typing = event.nativeEvent.isComposing || window.matchMedia('(pointer: coarse)').matches;
    if (event.key !== 'Enter' || event.shiftKey || typing) return;
    event.preventDefault();
    void ask(draft);
  };

  const lastQuestion = messages.findLast((m) => m.role === 'user')?.content;
  return (
    <div className="mx-auto flex min-h-[calc(100dvh-13rem)] max-w-3xl flex-col">
      <header className="mb-3 flex items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{t('nav.chat')}</h1>
        <div className="flex">
          <IconButton label={t('chat.new')} icon={SquarePen} disabled={!conversationId || busy} onClick={() => { open(''); box.current?.focus(); }} />
          <IconButton label={t('chat.history')} icon={History} onClick={() => setHistoryOpen(true)} />
          <IconButton label={t('chat.delete')} icon={Trash2} disabled={!conversationId || busy} onClick={() => void clear()} />
        </div>
      </header>
      <Notice>{t('chat.disclaimer')}</Notice>

      <div className="flex-1 space-y-4 py-5" role="log" aria-label={t('chat.log')} aria-busy={busy}>
        {loading && <Loading />}
        {loadFailed && <Notice kind="error" onRetry={() => setAttempt((n) => n + 1)}>{t('chat.loadFailed')}</Notice>}
        {!loading && !loadFailed && messages.length === 0 && (
          <Empty icon={MessageCircle} title={t('chat.welcome')}>
            <p>{t('chat.welcomeBody')}</p>
            <div className="mt-4 grid gap-2">
              {STARTERS.map((key) => (
                <button key={key} type="button" disabled={busy} onClick={() => void ask(t(key))} className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-start font-semibold text-ink hover:border-violet">{t(key)}</button>
              ))}
            </div>
          </Empty>
        )}
        {messages.map((message, i) => message.role === 'user' ? (
          <div key={i} className="flex justify-end"><p dir="auto" className="max-w-[85%] rounded-2xl rounded-ee-md bg-raised px-4 py-3 break-words whitespace-pre-wrap">{message.content}</p></div>
        ) : (
          <div key={i} className="rounded-2xl border border-line border-s-2 border-s-violet bg-surface p-4">
            <Markdown text={message.content} />
            {message.stopped && <p className="mt-3 text-sm text-muted">{t('chat.stopped')}</p>}
            {message.answer?.cutShort && <div className="mt-3"><Notice kind="warning">{t('chat.cutShort')}</Notice></div>}
            {message.answer?.fallback && <p className="mt-3 text-sm text-muted">{t('chat.fallback')}</p>}
            {message.answer && <Sources answer={message.answer} />}
            <div className="mt-2 flex flex-wrap">
              <IconButton label={t('common.copy')} icon={Copy} onClick={() => void copy(message.content)} />
              {'speechSynthesis' in window && <IconButton label={t('chat.listen')} icon={Volume2} onClick={() => speak(message.content)} />}
              {i === messages.length - 1 && lastQuestion && <IconButton label={t('chat.again')} icon={RefreshCw} disabled={busy} onClick={() => void ask(lastQuestion)} />}
            </div>
          </div>
        ))}
        {writing && <div className="rounded-2xl border border-line border-s-2 border-s-violet bg-surface p-4"><Markdown text={writing} /></div>}
        {busy && <p role="status" className="flex items-center gap-3 text-muted"><span className="skeleton size-3 rounded-full bg-violet" />{t(writing ? 'chat.writing' : 'chat.thinking')}</p>}
        {failure && <Notice kind="error" onRetry={() => void ask(failure.text, true)}>{failure.message}</Notice>}
        <div ref={end} className="scroll-mb-40" />
      </div>

      <form onSubmit={submit} className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex items-end gap-1 rounded-2xl border border-line bg-surface p-2 shadow-card lg:bottom-4">
        <label htmlFor="question" className="sr-only">{t('chat.placeholder')}</label>
        <textarea ref={box} id="question" rows={1} maxLength={MAX_LENGTH} dir="auto" value={draft} placeholder={t('chat.placeholder')} onKeyDown={onKey} onChange={(e) => setDraft(e.target.value)}
          className="field-sizing-content max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.5 outline-none placeholder:text-muted" />
        {dictation.supported && <IconButton label={t(dictation.listening ? 'chat.stopVoice' : 'chat.voice')} icon={Mic} active={dictation.listening} onClick={dictation.toggle} />}
        {busy ? (
          <button type="button" onClick={() => request.current?.abort()} aria-label={t('chat.stop')} title={t('chat.stop')} className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-raised text-ink">
            <Square size={18} fill="currentColor" aria-hidden />
          </button>
        ) : (
          <button type="submit" disabled={!draft.trim()} aria-label={t('chat.send')} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary disabled:opacity-50">
            <SendHorizontal size={20} className="rtl:-scale-x-100" aria-hidden />
          </button>
        )}
      </form>
      <HistoryDialog open={historyOpen} current={conversationId} onClose={() => setHistoryOpen(false)} onOpen={open} />
    </div>
  );
}

function Sources({ answer }: { answer: ChatAnswer }) {
  const { t } = useI18n();
  const { quran, hadith } = answer.sources;
  return (
    <div className="mt-4 space-y-3">
      {answer.unverifiedCitations.length > 0 && <Notice kind="warning">{t('chat.unverified', { list: answer.unverifiedCitations.join(', ') })}</Notice>}
      {quran.length + hadith.length > 0 && (
        <details className="rounded-xl border border-line px-3">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold"><BookOpen size={16} aria-hidden />{t('chat.sources', { count: quran.length + hadith.length })}</summary>
          <ul className="space-y-3 pb-3 text-sm">
            {quran.map((q) => <li key={`${q.surah}:${q.ayah}`}><span className="font-semibold text-gold">{q.surahName} {q.surah}:{q.ayah}</span><span lang="en" dir="ltr" className="block">{q.english}</span></li>)}
            {hadith.map((h) => (
              <li key={h.source}>
                {h.url ? <a href={h.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-gold">{h.source} · {h.grade}<ExternalLink size={14} aria-hidden /></a> : <span className="font-semibold text-gold">{h.source}</span>}
                <span lang="en" dir="ltr" className="block">{h.english}</span>
              </li>
            ))}
          </ul>
          <p className="pb-3 text-sm text-muted">{t('chat.sourcesNote')}</p>
        </details>
      )}
    </div>
  );
}

function HistoryDialog({ open, current, onClose, onOpen }: {
  open: boolean; current: string; onClose: () => void; onOpen: (id: string) => void;
}) {
  const { t, language } = useI18n();
  const [list, setList] = useState<ConversationSummary[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = useCallback(() => {
    setFailed(false);
    setList(null);
    api.conversations().then(setList).catch(() => setFailed(true));
  }, []);
  useEffect(() => { if (open) load(); }, [open, load]);
  return (
    <Dialog open={open} onClose={onClose} title={t('chat.history')}>
      {failed ? <Notice kind="error" onRetry={load}>{t('chat.loadFailed')}</Notice>
        : !list ? <Loading />
          : list.length === 0 ? <Empty icon={History} title={t('chat.noHistory')} /> : (
            <ul className="space-y-1">
              {list.map((c) => (
                <li key={c.id}><button type="button" onClick={() => onOpen(c.id)} aria-current={c.id === current || undefined} className="min-h-12 w-full rounded-xl px-3 py-2 text-start hover:bg-raised aria-current:bg-raised">
                  <span dir="auto" className="block truncate font-semibold">{c.title}</span>
                  <span className="text-sm text-muted">{formatDate(toKey(new Date(c.updatedAt)), language, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </button></li>
              ))}
            </ul>
          )}
    </Dialog>
  );
}
