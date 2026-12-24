import { ReactNode, useEffect, useId, useRef } from 'react';
import { ArrowLeft, LucideIcon, Search, Settings, X, RefreshCw } from 'lucide-react';
import { useApp } from '../appContext';
import type { Country } from '../data/countries';
import { Language, TRANSLATIONS } from '../utils/translations';

// Buttons shared by every screen, at least 48 px tall.
export const btn = 'min-h-12 px-5 rounded-xl font-medium text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-default';
export const btnPrimary = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const btnOutline = `${btn} bg-white text-brand border border-brand hover:bg-surface`;
export const btnSoft = `${btn} bg-sage text-brand-dark`;
export const card = 'bg-white border border-line rounded-2xl';
const iconButton = 'w-12 h-12 shrink-0 flex items-center justify-center rounded-xl text-ink hover:bg-surface';

const FLAGS = import.meta.glob<string>('../assets/flags/*.svg', { eager: true, query: '?url', import: 'default' });

/** A picture, because Windows shows flag emoji as two letters. Decoration only: the country name is always next to it. */
export function Flag({ country, className = 'w-8 h-6' }: { country: Country; className?: string }) {
  return <img src={FLAGS[`../assets/flags/${country.id.toLowerCase()}.svg`]} alt="" className={`${className} shrink-0 object-cover rounded-md border border-black/10`} />;
}

export function Leaf({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden>
      <path d="M29 3c1 8-2 15-9 17-3 1-6 0-8-1C12 10 19 4 29 3Z" />
      <path d="M10 20c-1-4-1-8 1-11C5 11 2 16 3 23c0 2 0 3-1 5l2 1c1-2 2-3 4-3 6 1 10-1 12-4-4 0-7 0-9-1 3-2 6-5 9-9-4 2-8 5-10 8Z" />
    </svg>
  );
}

/** The app name: RASA, with its first A in green. */
export function AppName({ onGreen }: { onGreen?: boolean }) {
  return <>R<span className={onGreen ? 'text-logo-light' : 'text-logo'}>A</span>SA</>;
}

export function Brand() {
  return (
    <span className="flex items-center gap-2 min-w-0 text-brand">
      <Leaf />
      <span className="text-xl font-extrabold tracking-wide text-ink"><AppName /></span>
    </span>
  );
}

export function LanguageSwitch({ lang, setLang }: { lang: Language; setLang: (l: Language) => void }) {
  return (
    <div className="flex shrink-0 border border-line bg-surface rounded-full text-sm font-medium" role="group" aria-label={TRANSLATIONS[lang].language}>
      {(['en', 'ms'] as const).map((l) => (
        <button key={l} type="button" lang={l} onClick={() => setLang(l)} aria-pressed={lang === l} aria-label={l === 'ms' ? 'Bahasa Melayu (BM)' : 'English (EN)'}
          className={`min-w-11 h-10 px-2.5 rounded-full ${lang === l ? 'bg-brand text-white' : 'text-ink'}`}>
          {l === 'ms' ? 'BM' : 'EN'}
        </button>
      ))}
    </div>
  );
}

export function IconButton({ Icon, label, onClick, className = '', pressed }: { Icon: LucideIcon; label: string; onClick: () => void; className?: string; pressed?: boolean }) {
  return <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} className={`${iconButton} ${className}`}><Icon className="w-6 h-6" aria-hidden /></button>;
}

interface PageProps {
  /** With a title the page has a back arrow. Without one it is the first page of a tab. */
  title?: string;
  onBack?: () => void;
  actions?: ReactNode;
  footer?: ReactNode;
  /** Content that uses the full width, above the rest. */
  banner?: ReactNode;
  narrow?: boolean;
  children: ReactNode;
}

export function Page({ title, onBack, actions, footer, banner, narrow, children }: PageProps) {
  const { lang, setLang, t, push, pop } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const sub = title !== undefined;
  // Screen readers and keyboards start at the top of a newly opened page.
  useEffect(() => { if (sub) box.current?.focus({ preventScroll: true }); }, []);
  const width = narrow ? 'max-w-3xl' : 'max-w-6xl';
  return (
    <div ref={box} tabIndex={-1} className="h-full flex flex-col bg-white outline-none">
      <header className="shrink-0 border-b border-line">
        <div className={`${width} mx-auto h-16 flex items-center gap-1 ${sub ? 'pl-1 pr-2' : 'px-4 pr-2'}`}>
          {sub && <IconButton Icon={ArrowLeft} label={t.backBtn} onClick={onBack ?? pop} />}
          <div className="flex-1 min-w-0">{sub ? <p className="text-lg font-semibold truncate">{title}</p> : <Brand />}</div>
          {actions ?? (!sub && (
            <>
              <LanguageSwitch lang={lang} setLang={setLang} />
              <IconButton Icon={Settings} label={t.settings} onClick={() => push({ kind: 'settings' })} />
            </>
          ))}
        </div>
      </header>
      <div className="flex-1 min-h-0 overflow-y-auto" data-scroll>
        {banner}
        <div className={`${width} mx-auto px-4 pt-4 pb-10`}>{children}</div>
      </div>
      {footer && <div className="shrink-0 border-t border-line bg-white"><div className={`${width} mx-auto px-4 py-3`}>{footer}</div></div>}
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight">{title}</h1>
      {sub && <p className="mt-1 text-[15px] text-muted leading-relaxed">{sub}</p>}
    </div>
  );
}

export function SectionTitle({ title, sub, onSeeAll, onReload }: { title: string; sub?: string; onSeeAll?: () => void; onReload?: () => void }) {
  const { t } = useApp();
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {(onSeeAll || onReload) && (
          <div className="flex flex-col items-end shrink-0">
            {onReload && <button type="button" onClick={onReload} aria-label={`${t.refresh}: ${title}`} className="min-h-12 px-1 text-sm font-medium text-brand flex items-center gap-1.5"><RefreshCw className="w-4 h-4" aria-hidden /> {t.refresh}</button>}
            {onSeeAll && <button type="button" onClick={onSeeAll} aria-label={`${t.seeAll}: ${title}`} className="min-h-12 px-1 text-sm font-medium text-brand">{t.seeAll}</button>}
          </div>
        )}
      </div>
      {sub && <p className="text-sm text-muted leading-relaxed">{sub}</p>}
    </div>
  );
}

export function SearchField({ value, onChange, placeholder, autoFocus }: { value: string; onChange: (v: string) => void; placeholder: string; autoFocus?: boolean }) {
  const { t } = useApp();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) input.current?.focus(); }, []);
  return (
    <div className="relative flex-1 min-w-0">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" aria-hidden />
      <input ref={input} type="search" enterKeyHint="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="w-full h-12 bg-surface border border-line rounded-[14px] pl-12 pr-12 text-base text-ellipsis placeholder:text-muted" />
      {value && (
        <button type="button" onClick={() => { onChange(''); input.current?.focus(); }} aria-label={t.clearSearch} className="absolute right-0 top-0 w-12 h-12 flex items-center justify-center text-ink">
          <X className="w-5 h-5" aria-hidden />
        </button>
      )}
    </div>
  );
}

/** One row of choices that scrolls sideways on a phone. */
export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-1">
      {options.map((o) => <Chip key={o.id} on={value === o.id} onClick={() => onChange(o.id)}>{o.label}</Chip>)}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on}
      className={`min-h-12 px-4 rounded-xl text-sm font-medium whitespace-nowrap border ${on ? 'bg-brand text-white border-brand' : 'bg-white text-ink border-line hover:bg-surface'}`}>
      {children}
    </button>
  );
}

export function Empty({ Icon, title, sub, children }: { Icon: LucideIcon; title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="py-12 px-4 flex flex-col items-center text-center">
      <span className="w-20 h-20 rounded-full bg-sage text-brand flex items-center justify-center mb-4"><Icon className="w-9 h-9" strokeWidth={1.75} aria-hidden /></span>
      <p className="text-lg font-semibold">{title}</p>
      {sub && <p className="mt-1 text-[15px] text-muted max-w-sm leading-relaxed">{sub}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

/** On or off setting. */
export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 min-h-12">
      <span id={id} className="text-[15px]">{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={() => onChange(!on)} className="h-12 px-1 flex items-center">
        <span className={`w-12 h-7 rounded-full p-0.5 transition-colors ${on ? 'bg-brand' : 'bg-muted'}`}><span className={`block w-6 h-6 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} /></span>
      </button>
    </div>
  );
}
