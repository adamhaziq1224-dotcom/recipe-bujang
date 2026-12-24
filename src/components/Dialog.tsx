import { ReactNode, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useAndroidBack } from '../native/backButton';

/** Window on top of the page. Closes with the X, Escape, the Android back button, or a tap outside. */
export function Dialog({ title, closeLabel, onClose, children }: { title: string; closeLabel: string; onClose: () => void; children: ReactNode }) {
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
      className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[85vh] rounded-[28px] bg-white text-[#2d2d2a] p-0 border border-[#e5e5df] shadow-2xl backdrop:bg-black/60"
    >
      <div className="p-6 md:p-8">
        <div className="flex items-start justify-between gap-4 mb-5">
          <h2 className="text-2xl font-serif font-bold italic text-[#3a3a2a]">{title}</h2>
          <button type="button" onClick={onClose} aria-label={closeLabel} className="p-2.5 -m-2 text-[#6e6e62] cursor-pointer"><X className="w-5 h-5" aria-hidden /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
