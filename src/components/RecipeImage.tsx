import { useEffect, useRef, useState } from 'react';
import { CakeSlice, Cookie, CookingPot, Croissant, CupSoda, Droplets, Drumstick, EggFried, Fish, LucideIcon, RefreshCw, Salad, Soup, Utensils } from 'lucide-react';
import { useApp } from '../appContext';
import { isOnline, resolveImage, sharpOnline } from '../data/imageCache';
import type { Category } from '../data/types';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  rice: CookingPot, noodles: Utensils, meat: Drumstick, seafood: Fish, vegetable: Salad,
  soup: Soup, bread: Croissant, snack: Cookie, dessert: CakeSlice, breakfast: EggFried, drink: CupSoda, sauce: Droplets,
};

/** Photos that were already shown. They appear at once the next time, without a skeleton. If the storage was emptied since, they load again. */
const seen = new Map<string, string>();

interface Props {
  src: string | null | undefined;
  /** Empty when the dish name is written right next to the photo. */
  alt: string;
  className?: string;
  /** Small pictures show only the icon when there is no photo. */
  small?: boolean;
  /** Chooses the drawing for a dish without a photo. It says what kind of dish it is and never pretends to be a photo. */
  category?: Category;
  /** Shows a button after a failed download. Leave it out when the picture is inside a button. */
  retry?: boolean;
  /** Shown straight away, for the main photo of a page. */
  eager?: boolean;
  /** Puts the sharp copy over the small one when it is ready. For big photos. */
  large?: boolean;
}

/** Photos packed in the app are ready at once: no skeleton and no fading in. */
const isPacked = (src: string) => src.startsWith('/photos/');

/** Shows the photo when it is close to the screen. With no photo, or if it fails, shows a neutral placeholder. */
export function RecipeImage({ src, alt, className = '', small, category, retry, eager, large }: Props) {
  const { t } = useApp();
  const box = useRef<HTMLSpanElement>(null);
  const packed = !!src && isPacked(src);
  const known = src ? seen.get(src) ?? (packed ? src : undefined) : undefined;
  const [visible, setVisible] = useState(!!eager || (!!known && !packed) || (packed && seen.has(src!)));
  const [url, setUrl] = useState<string | null>(known ?? null);
  const [loaded, setLoaded] = useState(!!known);
  const [sharp, setSharp] = useState(false);
  const [sharpUrl, setSharpUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const shownSrc = useRef(src);

  useEffect(() => {
    if (!box.current || visible) return;
    const watcher = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVisible(true), { rootMargin: packed ? '1200px' : '400px' });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, [visible]);

  useEffect(() => {
    if (shownSrc.current !== src) {
      shownSrc.current = src;
      setUrl(null);
      setLoaded(false);
      setSharp(false);
      setSharpUrl(null);
    }
    setFailed(false);
    if (!visible || !src) return;
    let active = true;
    resolveImage(src).then(
      (u) => active && setUrl(u),
      () => active && setFailed(true)
    );
    return () => { active = false; };
  }, [src, visible, attempt]);

  // Without internet the small photo simply stays.
  const sharpFromWebsite = () => { resolveImage(sharpOnline(src!)).then((u) => shownSrc.current === src && setSharpUrl(u), () => {}); };
  const online = !!src && isOnline(src);
  useEffect(() => { if (large && online && loaded) sharpFromWebsite(); }, [large, online, loaded, src]);

  const again = () => { setUrl(null); setLoaded(false); setAttempt((n) => n + 1); };
  // A photo that failed without internet is tried again when the internet is back.
  useEffect(() => {
    if (!failed) return;
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, [failed]);

  if (!src || failed) {
    const Icon = category ? CATEGORY_ICONS[category] : CookingPot;
    return (
      <span ref={box} className={`relative flex flex-col items-center justify-center gap-2 overflow-hidden bg-linear-to-br from-sage to-surface text-brand ${className}`}>
        <span className="contents" {...(alt ? { role: 'img', 'aria-label': `${alt}. ${failed ? t.photoFailed : t.photoMissing}` } : { 'aria-hidden': true })}>
          <span className={`rounded-full bg-white/60 flex items-center justify-center ${small ? 'w-11 h-11' : 'w-16 h-16'}`}><Icon className={small ? 'w-6 h-6' : 'w-8 h-8'} strokeWidth={1.5} aria-hidden /></span>
        </span>
        {failed && retry
          ? <button type="button" onClick={again} className="relative z-10 min-h-12 px-3 text-[13px] font-semibold flex items-center gap-1.5"><RefreshCw className="w-4 h-4" aria-hidden /> {t.photoRetry}</button>
          : !small && <span aria-hidden className="text-xs px-2 text-center text-brand-dark">{failed ? t.photoFailed : t.photoMissing}</span>}
      </span>
    );
  }
  return (
    <span ref={box} className={`relative block overflow-hidden bg-sage ${className}`}>
      {!loaded && <Shine />}
      {url && visible && (
        <img src={url} alt={alt} decoding="async" draggable={false} onLoad={() => { seen.set(src, url); setLoaded(true); }} onError={() => (seen.delete(src) ? again() : setFailed(true))}
          className={`absolute inset-0 w-full h-full object-cover ${packed ? '' : `transition-[opacity,scale] duration-500 ease-glide ${loaded ? '' : 'opacity-0 scale-105'}`}`} />
      )}
      {large && loaded && (packed || sharpUrl) && (
        <img src={sharpUrl ?? src.replace('/photos/', '/photos/large/')} alt="" aria-hidden decoding="async" draggable={false} onLoad={() => setSharp(true)} onError={() => packed && !sharpUrl && sharpFromWebsite()}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${sharp ? '' : 'opacity-0'}`} />
      )}
    </span>
  );
}

/** Moving light over something that is still loading. */
export const Shine = () => <span aria-hidden className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-white/55 to-transparent" />;

/** The shape of a recipe card, while the real one is on its way. */
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-3xl shadow-soft overflow-hidden relative">
      <div className="aspect-[6/5] bg-sage" />
      <div className="p-3.5 space-y-2.5"><div className="h-4 rounded-full bg-surface w-4/5" /><div className="h-3 rounded-full bg-surface w-1/2" /></div>
      <Shine />
    </div>
  );
}
