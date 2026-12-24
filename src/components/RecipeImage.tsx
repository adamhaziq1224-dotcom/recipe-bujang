import { useEffect, useRef, useState } from 'react';
import { CookingPot } from 'lucide-react';
import { useApp } from '../appContext';
import { resolveImage } from '../data/imageCache';

interface Props {
  src: string | null | undefined;
  /** Empty when the dish name is written right next to the photo. */
  alt: string;
  className?: string;
  /** Small pictures show only the icon when there is no photo. */
  small?: boolean;
}

/** Shows the photo when it is close to the screen. With no photo, or if it fails, shows a neutral placeholder. */
export function RecipeImage({ src, alt, className = '', small }: Props) {
  const { t } = useApp();
  const box = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current || visible) return;
    const watcher = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVisible(true), { rootMargin: '300px' });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, [visible]);

  useEffect(() => {
    setUrl(null);
    setLoaded(false);
    setFailed(false);
    if (!visible || !src) return;
    let active = true;
    resolveImage(src).then(
      (u) => active && setUrl(u),
      () => active && setFailed(true)
    );
    return () => { active = false; };
  }, [src, visible]);

  if (!src || failed) {
    return (
      <span ref={box} className={`relative flex flex-col items-center justify-center gap-1.5 overflow-hidden bg-sage text-brand-dark ${className}`}
        {...(alt ? { role: 'img', 'aria-label': `${alt}. ${t.photoMissing}` } : { 'aria-hidden': true })}>
        <CookingPot className={small ? 'w-7 h-7' : 'w-9 h-9'} strokeWidth={1.5} aria-hidden />
        {!small && <span className="text-xs px-2 text-center">{t.photoMissing}</span>}
      </span>
    );
  }
  return (
    <span ref={box} className={`relative block overflow-hidden bg-sage ${loaded ? '' : 'animate-pulse'} ${className}`}>
      {url && <img src={url} alt={alt} decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} className={`absolute inset-0 w-full h-full object-cover transition-opacity ${loaded ? '' : 'opacity-0'}`} />}
    </span>
  );
}
