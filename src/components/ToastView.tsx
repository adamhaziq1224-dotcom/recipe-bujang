import { useEffect, useRef } from 'react';
import { CircleAlert, CircleCheck } from 'lucide-react';
import type { ToastAction } from '../appContext';
import { useDragDown } from '../logic/gestures';

export interface Toast { id: number; message: string; type: 'success' | 'error'; action?: ToastAction }

/** Floating message above the dock. Swipe it down to send it away. As a popover it is also visible above an open window. */
export function ToastView({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.showPopover?.(); }, []);
  useDragDown(box, {
    onMove: (y) => { box.current!.style.translate = `0 ${y}px`; },
    onEnd: (y, speed) => { if (y > 24 || speed > 0.4) onClose(); else box.current!.style.translate = ''; },
  });
  const Icon = toast.type === 'error' ? CircleAlert : CircleCheck;
  return (
    <div ref={box} popover="manual" role={toast.type === 'error' ? 'alert' : 'status'}
      className={`fixed inset-auto bottom-24 inset-x-0 mx-auto w-[calc(100%-1.5rem)] max-w-md m-0 pl-4 pr-1.5 py-1 min-h-14 rounded-[1.35rem] shadow-float flex items-center gap-3 text-white text-[15px] border-0 animate-toast ${toast.type === 'error' ? 'bg-danger' : 'bg-brand'}`}>
      <Icon className="w-6 h-6 shrink-0" aria-hidden />
      <span className="flex-1 py-2.5 leading-snug min-w-0 break-words">{toast.message}</span>
      {toast.action && (
        <button type="button" onClick={() => { toast.action!.run(); onClose(); }} className="font-bold underline underline-offset-4 min-h-12 px-3.5 shrink-0">{toast.action.label}</button>
      )}
    </div>
  );
}
