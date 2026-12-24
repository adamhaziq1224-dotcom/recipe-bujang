import { useEffect, useRef, useState } from 'react';
import { Utensils } from 'lucide-react';
import { resolveImage } from '../data/imageCache';
import type { Translation } from '../utils/translations';

interface Props {
  src: string | null | undefined;
  alt: string;
  t: Translation;
  className?: string;
}

/** Shows the photo when it is close to the screen. With no photo, or if it fails, shows a neutral placeholder. */
export function RecipeImage({ src, alt, t, className = '' }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current || visible) return;
    const watcher = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setVisible(true), { rootMargin: '300px' });
    watcher.observe(box.current);
    return () => watcher.disconnect();
  }, [visible]);

  useEffect(() => {
    setUrl(null);
    setFailed(false);
    if (!visible || !src) return;
    let active = true;
    resolveImage(src).then(
      (u) => active && setUrl(u),
      () => active && setFailed(true)
    );
    return () => { active = false; };
  }, [src, visible]);

  const missing = !src || failed;
  return (
    <div ref={box} className={`relative overflow-hidden bg-[#ecece4] ${className}`}>
      {missing ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#6e6e62]" role="img" aria-label={`${alt}. ${t.photoMissing}`}>
          <Utensils className="w-9 h-9" aria-hidden />
          <span className="text-xs font-medium">{t.photoMissing}</span>
        </div>
      ) : (
        url && <img src={url} alt={alt} decoding="async" onError={() => setFailed(true)} className="absolute inset-0 w-full h-full object-cover" />
      )}
    </div>
  );
}
