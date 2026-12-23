import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type ButtonHTMLAttributes, type ReactNode
} from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, RotateCcw, X, type LucideIcon } from 'lucide-react';
import { useI18n } from '../../i18n';
import type { Sky } from '../../services/prayerTimes';
import { Skyline, Stars } from '../Sky';

/** The accent of a card. The classes are in index.css. */
export type Tone = 'aurora' | 'gold' | 'violet' | 'sapphire' | 'rose' | 'success';

const VARIANTS = {
  primary: 'btn-primary text-on-primary hover:brightness-110',
  secondary: 'border border-line bg-raised text-ink hover:border-aurora',
  ghost: 'text-muted hover:bg-raised hover:text-ink',
  danger: 'border border-danger text-danger hover:bg-danger/10'
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
  busy?: boolean;
}

export function Button({ variant = 'primary', busy, disabled, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold transition disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
    >
      {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  filled?: boolean;
}

export function IconButton({ label, icon: Icon, active, filled, className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      {...rest}
      aria-label={label}
      title={label}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-xl transition hover:bg-raised disabled:opacity-40 ${active ? 'text-aurora' : 'text-muted hover:text-ink'} ${className}`}
    >
      <Icon size={20} fill={filled ? 'currentColor' : 'none'} aria-hidden />
    </button>
  );
}

/** With an icon it is a card of night sky. Screens that open with such a card of their own leave the icon out. */
export function PageHeader({ title, subtitle, icon: Icon, sky = 'night', tone = 'aurora', children }: {
  title: string; subtitle?: string; icon?: LucideIcon; sky?: Sky; tone?: Tone; children?: ReactNode;
}) {
  if (Icon) {
    return (
      <header className={`hero tone-${tone} mb-5 flex flex-wrap items-center gap-4 p-5 sm:p-6`} data-sky={sky}>
        <Stars />
        <Skyline />
        <span className="badge badge-solid size-13 rounded-2xl"><Icon size={26} aria-hidden /></span>
        <div className="min-w-0 flex-[1_1_10rem]">
          <h1 className="text-2xl font-bold sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-0.5 break-words">{subtitle}</p>}
        </div>
        {children}
      </header>
    );
  }
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="title text-2xl font-bold sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 break-words text-muted">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function Section({ title, icon: Icon, tone = 'aurora', action, children, className = '' }: {
  title: string; icon?: LucideIcon; tone?: Tone; action?: ReactNode; children: ReactNode; className?: string;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`card tone-${tone} min-w-0 p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id={id} className="flex min-w-0 items-center gap-3 text-lg font-bold">
          {Icon && <span className="badge size-9"><Icon size={18} aria-hidden /></span>}
          <span className="min-w-0">{title}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const NOTICE = {
  info: { icon: Info, tone: 'text-sapphire' },
  warning: { icon: AlertTriangle, tone: 'text-warning' },
  error: { icon: AlertTriangle, tone: 'text-danger' },
  success: { icon: CheckCircle2, tone: 'text-success' }
};

export function Notice({ kind = 'info', children, onRetry }: {
  kind?: keyof typeof NOTICE; children: ReactNode; onRetry?: () => void;
}) {
  const { t } = useI18n();
  const { icon: Icon, tone } = NOTICE[kind];
  return (
    <div role={kind === 'error' ? 'alert' : undefined} className="flex items-start gap-3 rounded-xl border border-line bg-raised/50 p-3 text-sm">
      <Icon size={18} className={`mt-0.5 shrink-0 ${tone}`} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 px-2 font-semibold text-aurora sm:-my-3">
          <RotateCcw size={16} aria-hidden /> {t('common.retry')}
        </button>
      )}
    </div>
  );
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
      <span className="badge mb-1 size-16 rounded-full"><Icon size={28} aria-hidden /></span>
      <p className="font-semibold">{title}</p>
      {children && <div className="max-w-sm text-sm text-muted">{children}</div>}
    </div>
  );
}

export function Loading({ lines = 3 }: { lines?: number }) {
  const { t } = useI18n();
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: lines }, (_, i) => <div key={i} className="skeleton h-14" />)}
    </div>
  );
}

export function Progress({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}
      className="h-2 overflow-hidden rounded-full bg-raised">
      <div className="h-full rounded-full bg-linear-to-r from-primary to-tone transition-[width] duration-500 rtl:bg-linear-to-l" style={{ width: `${max ? Math.min(100, (value / max) * 100) : 0}%` }} />
    </div>
  );
}

/** The same as Progress, as a ring around a short text. */
export function Ring({ value, max, label, size = 76, tone = 'aurora', children }: {
  value: number; max: number; label: string; size?: number; tone?: Tone; children: ReactNode;
}) {
  const share = max ? Math.min(1, value / max) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}
      className={`tone-${tone} relative flex shrink-0 items-center justify-center`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r="35" fill="none" stroke="color-mix(in srgb, var(--tone) 20%, var(--raised))" strokeWidth="7" />
        {share > 0 && <circle cx="40" cy="40" r="35" fill="none" stroke={share === 1 ? 'var(--gold)' : 'var(--tone)'} strokeWidth="7" strokeLinecap="round"
          pathLength="1" strokeDasharray={`${share} 1`} className="transition-[stroke-dasharray] duration-500" />}
      </svg>
      <span className="tabular relative font-bold">{children}</span>
    </div>
  );
}

export function Switch({ checked, onChange, label, hint, disabled }: {
  checked: boolean; onChange: (next: boolean) => void; label: string; hint?: string; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="font-semibold">{label}</label>
        {hint && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      </div>
      <button
        id={id} type="button" role="switch" aria-checked={checked} aria-describedby={hint ? `${id}-hint` : undefined}
        disabled={disabled} onClick={() => onChange(!checked)}
        className={`flex h-8 w-14 shrink-0 items-center rounded-full border p-1 transition disabled:opacity-50 ${checked ? 'btn-primary border-primary' : 'border-line bg-raised'}`}
      >
        <span className={`size-6 rounded-full transition ${checked ? 'translate-x-[1.375rem] bg-on-primary rtl:-translate-x-[1.375rem]' : 'bg-muted'}`} />
      </button>
    </div>
  );
}

/** Options wrap onto the next line, so that none is hidden past the edge. `tabs` gives them equal widths, two in a row on phones. */
export function Choice<T extends string | number>({ label, value, options, onChange, tabs }: {
  label: string; value: T; options: Array<{ value: T; label: string; icon?: LucideIcon }>; onChange: (next: T) => void; tabs?: boolean;
}) {
  return (
    <div role="group" aria-label={label} className={tabs ? 'card grid grid-cols-2 gap-1 p-1 sm:grid-cols-4' : 'flex flex-wrap gap-2 py-1'}>
      {options.map((option) => (
        <button
          key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}
          className={`inline-flex min-h-11 min-w-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${option.value === value ? 'btn-primary border-primary text-on-primary' : tabs ? 'border-transparent text-muted hover:bg-raised hover:text-ink' : 'border-line bg-surface text-muted hover:border-aurora hover:text-ink'}`}
        >
          {option.icon && <option.icon size={18} className="shrink-0" aria-hidden />}
          <span className="min-w-0">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

/** A native modal dialog: focus stays inside, Escape closes it, focus returns afterwards. */
export function Dialog({ open, onClose, title, children, footer }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode;
}) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && dialog && !dialog.open) {
      dialog.showModal();
      // The browser would choose the close button, and React drops the autofocus attribute.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    }
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref} className="sheet" aria-labelledby={id} onClose={onClose}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 ps-5 pe-2">
            <h2 id={id} className="text-lg font-bold">{title}</h2>
            <IconButton label={t('common.close')} icon={X} onClick={onClose} />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
          {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line p-4">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

interface ConfirmRequest {
  title: string;
  message: string;
  action: string;
}

type ToastKind = 'success' | 'error' | 'info';

interface FeedbackValue {
  toast: (message: string, kind?: ToastKind) => void;
  confirm: (request: ConfirmRequest) => Promise<boolean>;
}

const FeedbackContext = createContext<FeedbackValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [message, setMessage] = useState<{ id: number; text: string; kind: ToastKind } | null>(null);
  const [pending, setPending] = useState<(ConfirmRequest & { answer: (yes: boolean) => void }) | null>(null);

  const toast = useCallback((text: string, kind: ToastKind = 'success') => {
    setMessage({ id: Date.now(), text, kind });
  }, []);
  const confirm = useCallback(
    (request: ConfirmRequest) => new Promise<boolean>((answer) => setPending({ ...request, answer })), []);

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(null), message.kind === 'error' ? 6000 : 3500);
    return () => window.clearTimeout(id);
  }, [message]);

  const settle = (yes: boolean) => {
    pending?.answer(yes);
    setPending(null);
  };
  const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);
  const Icon = message ? NOTICE[message.kind].icon : Info;

  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-8">
        {message && (
          <div key={message.id} className="page-in pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border border-line bg-raised px-4 py-3 text-sm font-semibold shadow-card">
            <Icon size={18} className={`shrink-0 ${NOTICE[message.kind].tone}`} aria-hidden />
            {message.text}
          </div>
        )}
      </div>
      <Dialog
        open={pending !== null} onClose={() => settle(false)} title={pending?.title ?? ''}
        footer={<>
          <Button variant="secondary" onClick={() => settle(false)}>{t('common.cancel')}</Button>
          <Button variant="danger" onClick={() => settle(true)}>{pending?.action}</Button>
        </>}
      >
        <p>{pending?.message}</p>
      </Dialog>
    </FeedbackContext.Provider>
  );
}

export function useFeedback(): FeedbackValue {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error('useFeedback must be used within FeedbackProvider');
  return value;
}
