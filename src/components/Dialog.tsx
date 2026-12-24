import { ReactNode, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useDragDown, useStable } from '../logic/gestures';
import { animate, calm } from '../logic/motion';
import { useAndroidBack } from '../native/backButton';
import { btn, btnSoft } from './ui';

/** Content can ask for a function that closes the window with its closing movement. */
type Content = ReactNode | ((close: () => void) => ReactNode);

interface Props {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: Content;
  footer?: Content;
  /** A floating card in the middle, for a preview. It draws its own close button. */
  floating?: boolean;
  /** Slides in from the left over the full height. It draws its own heading. */
  drawer?: boolean;
  /** Work is going on, so the window has to stay. */
  locked?: boolean;
}

/** Window on top of the page. On a phone it comes from the bottom. Closes with a swipe down, the X, Escape, the Android back button, or a tap outside. */
export function Dialog({ title, closeLabel, onClose, children, footer, floating, drawer, locked }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const away = () => (drawer ? { transform: 'translateX(-100%)' } : floating ? { transform: 'scale(0.92)', opacity: 0 } : { transform: 'translateY(100%)' });

  const close = useStable(() => {
    const el = box.current;
    if (!el || closing.current || locked) return;
    if (calm()) return onClose();
    closing.current = true;
    el.dataset.closing = '';
    const now = el.style.transform || 'none';
    el.animate([{ transform: now, opacity: 1 }, away()], { duration: 200, easing: 'ease-in', fill: 'forwards' });
    window.setTimeout(onClose, 190);
  });
  useAndroidBack(true, close);
  useEffect(() => {
    box.current?.showModal();
    void animate(box.current, [away(), { transform: 'none', opacity: 1 }], floating ? 320 : 380);
  }, []);
  useDragDown(box, {
    enabled: !drawer,
    scroller: () => list.current,
    onMove: (y) => { box.current!.style.transform = `translateY(${y}px)`; },
    onEnd: (y, speed) => {
      if (!locked && (y > 120 || (y > 24 && speed > 0.5))) return close();
      const from = box.current!.style.transform;
      box.current!.style.transform = '';
      void animate(box.current, [{ transform: from }, { transform: 'none' }], 320);
    },
  });
  const draw = (content: Content) => (typeof content === 'function' ? content(close) : content);

  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => e.target === box.current && close()}
      className={`sheet ${drawer
        ? 'm-0 h-app w-[86%] max-w-[23rem] rounded-r-[2rem] max-h-none'
        : floating
        ? 'm-auto w-[calc(100%-2rem)] max-w-md rounded-[2rem]'
        : 'm-0 mt-auto w-full max-w-none sm:m-auto sm:max-w-lg rounded-t-[2rem] sm:rounded-[2rem]'} ${drawer ? '' : 'max-h-[88dvh]'} bg-paper text-ink p-0 border-0 shadow-float overflow-hidden`}
    >
      <div className={`flex flex-col ${drawer ? 'h-full' : 'max-h-[88dvh]'}`}>
        {!floating && !drawer && (
          <div className="shrink-0">
            <span className="sm:hidden block w-10 h-1.5 rounded-full bg-ink/15 mx-auto mt-2.5" aria-hidden />
            <div className="flex items-center justify-between gap-4 pl-6 pr-3 pt-1.5 pb-1">
              <h2 className="text-xl font-bold tracking-tight min-w-0 break-words">{title}</h2>
              <button type="button" onClick={close} aria-label={closeLabel} className="w-12 h-12 shrink-0 flex items-center justify-center"><span className="w-9 h-9 rounded-full bg-surface flex items-center justify-center"><X className="w-5 h-5" aria-hidden /></span></button>
            </div>
          </div>
        )}
        <div ref={list} className={`${floating || drawer ? '' : 'px-5 pb-6 pt-1'} ${drawer ? 'flex-1 min-h-0' : ''} overflow-y-auto overscroll-none`}>{draw(children)}</div>
        {footer && <div className={`shrink-0 ${drawer ? '' : 'px-5 py-3 border-t border-line'}`}>{draw(footer)}</div>}
      </div>
    </dialog>
  );
}

/** Asks before something is removed or stopped. */
export function Confirm({ title, text, yes, no, closeLabel, busy, onYes, onNo }: { title: string; text: string; yes: string; no: string; closeLabel: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <Dialog title={title} closeLabel={closeLabel} onClose={onNo} locked={busy}>
      {(close) => (
        <>
          <p className="text-[15px] leading-relaxed mb-5">{text}</p>
          <div className="flex gap-3">
            <button type="button" disabled={busy} onClick={close} className={`${btnSoft} flex-1`}>{no}</button>
            <button type="button" disabled={busy} onClick={onYes} className={`${btn} flex-1 bg-danger text-white`}>{yes}</button>
          </div>
        </>
      )}
    </Dialog>
  );
}
