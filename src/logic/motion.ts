/** Helpers for movement. Everything here does nothing when the phone is set to reduce motion. */

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The app is drawn at --app-size, but touches and measured boxes are in real screen pixels. */
const appSize = () => Number(getComputedStyle(document.documentElement).getPropertyValue('--app-size')) || 1;
export const toCss = (screenPixels: number) => screenPixels / appSize();

export const GLIDE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function animate(el: Element | null | undefined, frames: Keyframe[], ms: number, easing = GLIDE): Promise<void> {
  if (!el || calm()) return Promise.resolve();
  // A page that is hidden or removed in the middle cancels its animation, which is fine.
  return el.animate(frames, { duration: ms, easing }).finished.then(() => {}, () => {});
}

// ---------------------------------------------------------- shared photo
// The photo of a card travels to its place on the recipe page, and back, so it is clear which recipe was opened.

let flying: { src: string; from: DOMRect; radius: string; at: number } | null = null;

const inView = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;

/** Remembers where a photo is just before the page changes. */
export function photoLeaves(box: Element | null | undefined) {
  flying = null;
  const img = box?.querySelector('img');
  if (!box || !img?.complete || !img.naturalWidth || calm()) return;
  const from = box.getBoundingClientRect();
  if (inView(from)) flying = { src: img.currentSrc || img.src, from, radius: getComputedStyle(box).borderRadius, at: performance.now() };
}

/** Moves the remembered photo to its new place: the first of these that is on the screen. Returns false when there is nothing to move. */
export function photoArrives(...places: (HTMLElement | null | undefined)[]): boolean {
  const move = flying;
  flying = null;
  if (!move || performance.now() - move.at > 800) return false;
  const box = places.find((p) => p && inView(p.getBoundingClientRect()));
  if (!box) return false;
  const to = box.getBoundingClientRect();

  const { from } = move;
  const radius = parseFloat(getComputedStyle(box).borderRadius) || 0;
  const size = Math.max(from.width / to.width, from.height / to.height);
  // The copy has its final size from the start. It begins shrunk and cropped to look like the first photo.
  const cropX = (to.width - from.width / size) / 2;
  const cropY = (to.height - from.height / size) / 2;
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  const y = from.top + from.height / 2 - (to.top + to.height / 2);
  const copy = document.createElement('img');
  copy.src = move.src;
  copy.alt = '';
  copy.setAttribute('aria-hidden', 'true');
  Object.assign(copy.style, {
    position: 'fixed', zIndex: '60', objectFit: 'cover', pointerEvents: 'none', willChange: 'transform, clip-path',
    left: `${toCss(to.left)}px`, top: `${toCss(to.top)}px`, width: `${toCss(to.width)}px`, height: `${toCss(to.height)}px`,
  });
  document.body.append(copy);
  box.style.visibility = 'hidden';
  void animate(copy, [
    { transform: `translate(${toCss(x)}px, ${toCss(y)}px) scale(${size})`, clipPath: `inset(${toCss(cropY)}px ${toCss(cropX)}px round ${(parseFloat(move.radius) || 0) / size}px)` },
    { transform: 'none', clipPath: `inset(0px 0px round ${radius}px)` },
  ], 420).then(() => {
    box.style.visibility = '';
    copy.remove();
  });
  return true;
}
