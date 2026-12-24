import { ReactNode, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useAndroidBack } from '../native/backButton';
import { btn, btnSoft } from './ui';

interface Props {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** Window on top of the page. On a phone it comes from the bottom. Closes with the X, Escape, the Android back button, or a tap outside. */
export function Dialog({ title, closeLabel, onClose, children, footer }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  useAndroidBack(true, onClose);
  useEffect(() => {
    box.current?.showModal();
  }, []);

  return (
    <dialog
      ref={box}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === box.current && onClose()}
      className="m-0 mt-auto w-full max-w-none sm:m-auto sm:max-w-lg max-h-[88dvh] rounded-t-3xl sm:rounded-2xl bg-white text-ink p-0 border-0 shadow-xl backdrop:bg-black/50 overflow-hidden"
    >
      <div className="flex flex-col max-h-[88dvh]">
        <div className="shrink-0 flex items-center justify-between gap-4 pl-5 pr-2 pt-3 pb-1">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="w-12 h-12 flex items-center justify-center rounded-xl"><X className="w-6 h-6" aria-hidden /></button>
        </div>
        <div className="px-5 pb-6 pt-1 overflow-y-auto">{children}</div>
        {footer && <div className="shrink-0 px-5 py-3 border-t border-line">{footer}</div>}
      </div>
    </dialog>
  );
}

/** Asks before something is removed or stopped. */
export function Confirm({ title, text, yes, no, closeLabel, busy, onYes, onNo }: { title: string; text: string; yes: string; no: string; closeLabel: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <Dialog title={title} closeLabel={closeLabel} onClose={() => !busy && onNo()}>
      <p className="text-[15px] leading-relaxed mb-5">{text}</p>
      <div className="flex gap-3">
        <button type="button" disabled={busy} onClick={onNo} className={`${btnSoft} flex-1`}>{no}</button>
        <button type="button" disabled={busy} onClick={onYes} className={`${btn} flex-1 bg-danger text-white`}>{yes}</button>
      </div>
    </Dialog>
  );
}
