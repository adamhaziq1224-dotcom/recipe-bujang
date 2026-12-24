import { PointerEvent, ReactNode, useRef, useState } from 'react';
import { LucideIcon } from 'lucide-react';
import { useStable } from '../logic/gestures';
import { toCss } from '../logic/motion';
import { haptic } from '../native/haptics';

export interface SwipeAction { Icon: LucideIcon; label: string; className: string; run: () => void }

const EACH = 84;

/**
 * A row that slides to the left and shows its buttons. The same actions are always reachable without swiping
 * (tap or long press on the row), so the hidden buttons are left out for keyboards and screen readers until they show.
 */
export function SwipeRow({ actions, children }: { actions: SwipeAction[]; children: ReactNode }) {
  const front = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; from: number; moving: boolean } | null>(null);
  const swiped = useRef(false);
  const [open, setOpen] = useState(false);
  /** The buttons are only drawn once the row moves, so their colour never shows at the rounded edges. */
  const [shown, setShown] = useState(false);
  const wide = EACH * actions.length;

  const place = (x: number, spring: boolean) => {
    if (!front.current) return;
    front.current.style.transition = spring ? 'transform 0.42s var(--spring)' : 'none';
    front.current.style.transform = x ? `translateX(${x}px)` : '';
  };
  const settle = useStable((next: boolean) => {
    setOpen(next);
    place(next ? -wide : 0, true);
    if (!next) window.setTimeout(() => { if (!front.current?.style.transform) setShown(false); }, 380);
  });
  const down = (e: PointerEvent) => { swiped.current = false; drag.current = { x: e.clientX, y: e.clientY, from: open ? -wide : 0, moving: false }; };
  const over = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = toCss(e.clientX - d.x);
    if (!d.moving) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(toCss(e.clientY - d.y))) return;
      d.moving = true;
      swiped.current = true;
      setShown(true);
      try { front.current?.setPointerCapture(e.pointerId); } catch { /* The finger is already up. */ }
    }
    const x = d.from + dx;
    place(x > 0 ? 0 : x < -wide ? -wide + (x + wide) * 0.25 : x, false);
  };
  const up = (e: PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moving) return;
    const x = d.from + toCss(e.clientX - d.x);
    const next = e.type === 'pointercancel' ? open : d.from ? x < -wide * 0.7 : x < -wide * 0.3;
    if (next !== open) haptic('tick');
    settle(next);
  };

  return (
    <div className="relative rounded-3xl overflow-hidden shadow-soft bg-white">
      {shown && (
        <div inert={!open} className="absolute inset-y-0 right-0 flex" style={{ width: wide }}>
          {actions.map(({ Icon, label, className, run }) => (
            <button key={label} type="button" onClick={() => { settle(false); run(); }} className={`still flex-1 flex flex-col items-center justify-center gap-1 text-[13px] font-semibold text-white ${className}`}><Icon className="w-5 h-5" aria-hidden /> {label}</button>
          ))}
        </div>
      )}
      <div ref={front} onPointerDown={down} onPointerMove={over} onPointerUp={up} onPointerCancel={up}
        onClickCapture={(e) => {
          if (!swiped.current && !open) return;
          e.preventDefault();
          e.stopPropagation();
          // The click that ends a swipe is ignored. A tap on an open row closes it.
          if (!swiped.current) settle(false);
          swiped.current = false;
        }}
        className="relative bg-white touch-pan-y">
        {children}
      </div>
    </div>
  );
}
