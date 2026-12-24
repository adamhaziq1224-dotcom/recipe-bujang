import { MouseEvent, PointerEvent, RefObject, useEffect, useRef } from 'react';
import { haptic } from '../native/haptics';
import { toCss } from './motion';

/** Always calls the newest version of a function, without making a new one on every draw. */
export function useStable<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const latest = useRef(fn);
  latest.current = fn;
  return useRef((...args: A) => latest.current(...args)).current;
}

/**
 * Hold a finger on something, right-click it, or press the keyboard's menu key.
 * The tap that ends the hold does not also count as a normal tap.
 */
export function useLongPress(onHold: () => void) {
  const hold = useStable(onHold);
  const state = useRef({ timer: 0, x: 0, y: 0, fired: false }).current;
  useEffect(() => () => window.clearTimeout(state.timer), []);
  const cancel = () => window.clearTimeout(state.timer);
  const fire = () => {
    cancel();
    if (state.fired) return;
    state.fired = true;
    haptic('long');
    hold();
  };
  return {
    onPointerDown: (e: PointerEvent) => {
      state.fired = false;
      if (e.pointerType === 'mouse') return;
      state.x = e.clientX;
      state.y = e.clientY;
      cancel();
      state.timer = window.setTimeout(fire, 450);
    },
    onPointerMove: (e: PointerEvent) => { if (Math.hypot(e.clientX - state.x, e.clientY - state.y) > 9) cancel(); },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onContextMenu: (e: MouseEvent) => { e.preventDefault(); fire(); },
    onClickCapture: (e: MouseEvent) => {
      if (!state.fired) return;
      state.fired = false;
      if (e.detail === 0) return; // From the keyboard, after the menu was closed.
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

interface DragDown {
  /** The list inside, if there is one. Pulling only starts when it is at its top. */
  scroller?: () => Element | null | undefined;
  onMove: (distance: number) => void;
  /** Speed is in pixels per millisecond. */
  onEnd: (distance: number, speed: number) => void;
  enabled?: boolean;
}

/** One finger pulling down, for closing a sheet and for pull to refresh. Never blocks normal scrolling. */
export function useDragDown(box: RefObject<HTMLElement | null>, { scroller, onMove, onEnd, enabled = true }: DragDown) {
  const move = useStable(onMove);
  const end = useStable(onEnd);
  const list = useStable(() => scroller?.());
  useEffect(() => {
    const el = box.current;
    if (!el || !enabled) return;
    let start: { x: number; y: number } | null = null;
    let from: number | null = null;
    let last = { y: 0, at: 0, speed: 0 };
    let distance = 0;

    const down = (e: TouchEvent) => {
      start = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
      from = null;
      distance = 0;
    };
    const drag = (e: TouchEvent) => {
      if (!start) return;
      const { clientX: x, clientY: y } = e.touches[0];
      if (from === null) {
        const dx = Math.abs(x - start.x);
        const dy = y - start.y;
        if (dx < 8 && Math.abs(dy) < 8) return;
        const inside = list();
        const within = inside?.contains(e.target as Node);
        if (dy < 8 || dx > dy || (within && inside!.scrollTop > 0)) { start = null; return; }
        from = y;
        last = { y, at: e.timeStamp, speed: 0 };
      }
      last = { y, at: e.timeStamp, speed: (y - last.y) / Math.max(1, e.timeStamp - last.at) };
      distance = Math.max(0, toCss(y - from));
      move(distance);
    };
    const up = () => {
      if (from !== null) end(distance, last.speed);
      start = null;
      from = null;
    };
    const quiet = { passive: true };
    el.addEventListener('touchstart', down, quiet);
    el.addEventListener('touchmove', drag, quiet);
    el.addEventListener('touchend', up, quiet);
    el.addEventListener('touchcancel', up, quiet);
    return () => {
      el.removeEventListener('touchstart', down);
      el.removeEventListener('touchmove', drag);
      el.removeEventListener('touchend', up);
      el.removeEventListener('touchcancel', up);
    };
  }, [enabled]);
}
