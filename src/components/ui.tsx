import { CSSProperties, ReactNode, useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, LucideIcon, Minus, Plus, RefreshCw, Search, X } from 'lucide-react';
import { useApp } from '../appContext';
import type { Country } from '../data/countries';
import { useDragDown } from '../logic/gestures';
import { calm } from '../logic/motion';
import { haptic } from '../native/haptics';
import { Language, TRANSLATIONS } from '../utils/translations';

// Buttons shared by every screen, at least 48 px tall.
export const btn = 'min-h-12 px-5 rounded-2xl font-semibold text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-default';
export const btnPrimary = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const btnOutline = `${btn} bg-white text-brand border border-brand/30 hover:bg-surface`;
export const btnSoft = `${btn} bg-sage text-brand-dark`;
export const card = 'bg-white rounded-3xl shadow-soft';
export const field = 'h-12 bg-white border border-line rounded-2xl text-base placeholder:text-muted';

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

export function GoogleMark() {
  return (
    <svg className="w-6 h-6 bg-white rounded-full p-0.5" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
    </svg>
  );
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
    <div className="flex shrink-0 border border-line bg-white rounded-full text-sm font-semibold" role="group" aria-label={TRANSLATIONS[lang].language}>
      {(['en', 'ms'] as const).map((l) => (
        <button key={l} type="button" lang={l} onClick={() => setLang(l)} aria-pressed={lang === l} aria-label={l === 'ms' ? 'Bahasa Melayu (BM)' : 'English (EN)'}
          className={`min-w-11 h-10 px-2.5 rounded-full ${lang === l ? 'bg-brand text-white' : 'text-ink'}`}>
          {l === 'ms' ? 'BM' : 'EN'}
        </button>
      ))}
    </div>
  );
}

export function IconButton({ Icon, label, onClick, className = '', pressed, raised }: { Icon: LucideIcon; label: string; onClick: () => void; className?: string; pressed?: boolean; /** On top of a photo. */ raised?: boolean }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed} className={`w-12 h-12 shrink-0 flex items-center justify-center text-ink ${className}`}>
      <span className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${raised ? 'glass shadow-soft' : 'hover:bg-surface'}`}><Icon className="w-[22px] h-[22px]" aria-hidden /></span>
    </button>
  );
}

interface PageProps {
  /** With a title the page has a back arrow. Without one it is the first page of a tab. */
  title?: string;
  /** First page of a tab: shown in the bar once the big heading has scrolled away. */
  heading?: string;
  onBack?: () => void;
  /** A function is told whether the bar is see-through at the moment. */
  actions?: ReactNode | ((clear: boolean) => ReactNode);
  /** Buttons that float above the navigation dock. */
  footer?: ReactNode;
  /** Content that uses the full width, above the rest. */
  banner?: ReactNode;
  /** The banner is a photo that starts at the top of the screen, behind the bar. */
  immersive?: boolean;
  /** Replaces the bar's name after scrolling, for example with a small search button. */
  compact?: ReactNode;
  narrow?: boolean;
  /** Pages without the navigation dock. */
  noDock?: boolean;
  /** Pulling the page down runs this. */
  onRefresh?: () => Promise<unknown>;
  children: ReactNode;
}

const PULL = 72;
const SHORT_NAME: Record<Language, string> = { en: 'EN', ms: 'BM' };

export function Page({ title, heading, onBack, actions, footer, banner, immersive, compact, narrow, noDock, onRefresh, children }: PageProps) {
  const { lang, setLang, t, pop, openDashboard } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const spinner = useRef<HTMLDivElement>(null);
  const armed = useRef(false);
  const [refreshing, setRefreshing] = useState(false);
  const [small, setSmall] = useState(false);
  const sub = title !== undefined;
  // Screen readers and keyboards start at the top of a newly opened page.
  useEffect(() => { if (sub) box.current?.focus({ preventScroll: true }); }, []);

  const pullTo = (y: number, smooth?: boolean) => {
    const spring = smooth && !calm() ? 'transform 0.4s var(--spring), opacity 0.2s' : 'none';
    for (const el of [scroller.current, spinner.current]) if (el) el.style.transition = spring;
    if (scroller.current) scroller.current.style.transform = y ? `translateY(${y}px)` : '';
    if (spinner.current) {
      spinner.current.style.transform = `translateY(${y / 2}px) rotate(${y * 3}deg)`;
      spinner.current.style.opacity = String(Math.min(1, y / PULL));
    }
  };
  useDragDown(scroller, {
    enabled: !!onRefresh,
    scroller: () => scroller.current,
    onMove: (distance) => {
      if (refreshing) return;
      const y = distance * 0.45;
      pullTo(Math.min(y, PULL * 1.4));
      if (y > PULL !== armed.current) { armed.current = y > PULL; if (armed.current) haptic('select'); }
    },
    onEnd: () => {
      if (refreshing) return;
      if (!armed.current) return pullTo(0, true);
      armed.current = false;
      setRefreshing(true);
      pullTo(PULL, true);
      // Shown for a moment even when it is quick, so it is clear that something happened.
      void Promise.all([onRefresh!(), new Promise((r) => setTimeout(r, 500))]).finally(() => { setRefreshing(false); pullTo(0, true); });
    },
  });

  const width = narrow ? 'max-w-3xl' : 'max-w-6xl';
  const clear = immersive && !small;
  const fade = 'transition-opacity duration-200';
  return (
    <div ref={box} tabIndex={-1} style={noDock ? ({ '--dock': '0.75rem' } as CSSProperties) : undefined} className="relative h-full bg-paper outline-none overflow-hidden">
      {onRefresh && (
        <div ref={spinner} aria-hidden className="absolute top-[4.75rem] inset-x-0 mx-auto w-9 h-9 text-brand opacity-0 flex items-center justify-center"><Leaf className={`w-7 h-7 ${refreshing ? 'animate-pulse' : ''}`} /></div>
      )}
      {onRefresh && <p role="status" className="sr-only">{refreshing ? t.refreshing : ''}</p>}
      <div ref={scroller} data-scroll onScroll={(e) => setSmall(e.currentTarget.scrollTop > (immersive ? 150 : sub ? 8 : 44))} className={`h-full overflow-y-auto overscroll-none ${immersive ? '' : sub ? 'pt-16' : 'pt-24'}`}>
        {banner}
        <div className={`${width} mx-auto px-4 ${sub ? 'pt-3' : ''}`} style={{ paddingBottom: `calc(var(--dock) + ${footer ? '5.5rem' : '1.25rem'})` }}>{children}</div>
      </div>

      {sub ? (
        <header className={`absolute top-0 inset-x-0 z-20 border-b transition-[background-color,border-color] duration-200 ${small ? 'glass-paper border-line/70' : 'border-transparent'}`}>
          <div className={`${width} mx-auto h-16 flex items-center gap-1 pl-1 pr-2`}>
            <IconButton Icon={ArrowLeft} label={t.backBtn} onClick={onBack ?? pop} raised={clear} />
            <p className={`flex-1 min-w-0 text-lg font-bold tracking-tight truncate ${fade} ${clear ? 'opacity-0' : ''}`}>{title}</p>
            {typeof actions === 'function' ? actions(!!clear) : actions}
          </div>
        </header>
      ) : (
        <>
          {/* Covers the thin gap above the bar, so nothing shows through while scrolling. */}
          <span aria-hidden className="absolute top-0 inset-x-0 h-2 z-10 bg-paper" />
          <header className="on-dark absolute top-2 inset-x-2 z-20 rounded-[1.75rem] bg-brand text-white shadow-[0_6px_18px_-10px_rgb(0_48_26/0.5)]">
            <div className={`${width} mx-auto flex items-center gap-2 transition-[height] duration-200 ${small ? 'h-[4.1rem] pl-5 pr-3' : 'h-[4.7rem] pl-6 pr-3'}`}>
              <button type="button" onClick={() => { haptic('tick'); openDashboard(); }} aria-haspopup="dialog" aria-label={`RASA: ${t.dashboard}`} className="min-h-12 min-w-0 flex items-center gap-2.5 text-left">
                <Leaf className={small ? 'w-9 h-9' : 'w-8 h-8'} />
                {!small && <span className="text-[1.6rem] leading-none font-extrabold tracking-wide"><AppName onGreen /></span>}
                {!small && <span className={`${actions ? 'hidden min-[380px]:inline' : ''} min-w-0 text-[13px] leading-tight text-sage font-medium border-l border-white/30 pl-2.5 text-balance`}>{t.tagline}</span>}
              </button>
              <div className="flex-1 min-w-0">{small && (compact ?? <p className="text-lg font-bold tracking-tight truncate animate-rise">{heading}</p>)}</div>
              {typeof actions === 'function' ? actions(false) : actions}
              <button type="button" onClick={() => { haptic('tick'); setLang(lang === 'en' ? 'ms' : 'en'); }} aria-label={t.switchLanguage} className="w-12 h-12 shrink-0 text-base font-bold">{SHORT_NAME[lang]}</button>
            </div>
          </header>
        </>
      )}

      {footer && (
        <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none bg-linear-to-t from-paper from-55% to-transparent pt-10" style={{ paddingBottom: 'var(--dock)' }}>
          <div className={`${width} mx-auto px-4 pointer-events-auto`}>{footer}</div>
        </div>
      )}
    </div>
  );
}

export function PageTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div>
      <h1 className="text-[1.8rem] leading-[1.15] font-extrabold tracking-[-0.03em]">{title}</h1>
      {sub && <p className="mt-1 text-[15px] text-muted leading-normal">{sub}</p>}
    </div>
  );
}

/** `onReload` shows other items in the same section. The icon turns once with every tap. */
export function SectionTitle({ title, sub, onSeeAll, onReload }: { title: string; sub?: string; onSeeAll?: () => void; onReload?: () => void }) {
  const { t } = useApp();
  const [turns, setTurns] = useState(0);
  return (
    <div className="mb-2">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[1.35rem] leading-tight font-bold tracking-[-0.02em]">{title}</h2>
        {(onSeeAll || onReload) && (
          <div className="flex items-center shrink-0">
            {onReload && (
              <button type="button" onClick={() => { haptic('tick'); setTurns(turns + 1); onReload(); }} aria-label={`${t.showOthers}: ${title}`} title={t.showOthers} className="w-12 h-12 flex items-center justify-center text-brand">
                <span className="w-9 h-9 rounded-full bg-sage flex items-center justify-center"><RefreshCw className="w-4.5 h-4.5 transition-transform duration-500 ease-glide" style={{ transform: `rotate(${turns * 360}deg)` }} aria-hidden /></span>
              </button>
            )}
            {onSeeAll && <button type="button" onClick={onSeeAll} aria-label={`${t.seeAll}: ${title}`} className="min-h-12 px-1 text-sm font-semibold text-brand">{t.seeAll}</button>}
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
        className={`${field} w-full pl-12 pr-12 text-ellipsis`} />
      {value && (
        <button type="button" onClick={() => { onChange(''); input.current?.focus(); }} aria-label={t.clearSearch} className="absolute right-0 top-0 w-12 h-12 flex items-center justify-center text-ink">
          <X className="w-5 h-5" aria-hidden />
        </button>
      )}
    </div>
  );
}

/** One row of choices that scrolls sideways on a phone. */
export function Chips<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; label: ReactNode }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 py-1">
      {options.map((o) => <Chip key={o.id} on={value === o.id} onClick={() => onChange(o.id)}>{o.label}</Chip>)}
    </div>
  );
}

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={() => { haptic('tick'); onClick(); }} aria-pressed={on}
      className={`min-h-12 px-4 rounded-2xl text-sm font-semibold whitespace-nowrap border shrink-0 inline-flex items-center gap-2 ${on ? 'bg-brand text-white border-brand' : 'bg-white text-ink border-line hover:bg-surface'}`}>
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
      <button type="button" role="switch" aria-checked={on} aria-labelledby={id} onClick={() => { haptic('tick'); onChange(!on); }} className="h-12 px-1 flex items-center">
        <span className={`w-12 h-7 rounded-full p-0.5 transition-colors duration-200 ${on ? 'bg-brand' : 'bg-muted'}`}><span className={`block w-6 h-6 rounded-full bg-white transition-transform duration-300 ease-(--spring) ${on ? 'translate-x-5' : ''}`} /></span>
      </button>
    </div>
  );
}

/** Minus and plus around a number. */
export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const { t } = useApp();
  const set = (n: number) => { haptic('tick'); onChange(n); };
  const round = 'w-12 h-12 flex items-center justify-center disabled:opacity-40';
  const face = 'w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center';
  return (
    <div role="group" aria-label={label} className="bg-sage rounded-2xl pl-4 pr-2 py-1.5 flex items-center gap-1">
      <span className="flex-1 font-semibold text-[15px] text-brand-dark">{label}</span>
      <button type="button" disabled={value <= min} onClick={() => set(value - 1)} aria-label={t.fewer} className={round}><span className={face}><Minus className="w-5 h-5" aria-hidden /></span></button>
      <output key={value} className="w-9 text-center text-lg font-bold tabular-nums animate-rise" aria-live="polite">{value}</output>
      <button type="button" disabled={value >= max} onClick={() => set(value + 1)} aria-label={t.moreServings} className={round}><span className={face}><Plus className="w-5 h-5" aria-hidden /></span></button>
    </div>
  );
}
