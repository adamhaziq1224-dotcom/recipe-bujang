import { Capacitor, registerPlugin } from '@capacitor/core';
import { useEffect, useState } from 'react';
import { calm } from '../logic/motion';
import { TRANSLATIONS } from '../utils/translations';
import { AppName, Leaf } from './ui';

/** How long the opening screen stays, fade included. */
const SHOW_MS = 2000;
const FADE_MS = 300;
const onPhone = Capacitor.isNativePlatform();
/** Tells Android that its start screen can go (OpeningPlugin.java). */
const start = registerPlugin<{ drawn(): Promise<void> }>('Opening');

/**
 * The logo, the name and who made the app. It lies over the app while that loads underneath, so the wait is not added
 * to the loading time. When loading takes longer than the opening screen, it stays and says so.
 */
export function Opening({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  /** On a phone nothing moves until Android's start screen is gone, or the leaf would jump. */
  const [begun, setBegun] = useState(!onPhone);
  const [shown, setShown] = useState(false);
  const leaving = shown && ready;
  useEffect(() => {
    if (begun) return;
    let timer = 0;
    // Two frames and a moment later the still leaf is really on the screen, under Android's own.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      timer = window.setTimeout(() => {
        void start.drawn().catch(() => {}).then(() => setBegun(true));
      }, 150);
    }));
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!begun) return;
    const timer = window.setTimeout(() => setShown(true), calm() ? SHOW_MS : SHOW_MS - FADE_MS);
    return () => window.clearTimeout(timer);
  }, [begun]);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onDone, calm() ? 0 : FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ms';
  return (
    <div className={`fixed inset-0 z-50 bg-paper flex items-center justify-center transition-opacity duration-300 ${leaving ? 'opacity-0' : ''}`}>
      {/* The first row is in the exact middle, where Android's start screen shows the leaf. */}
      <div className={`relative flex items-center gap-3 text-brand ${begun ? '' : 'opening-wait'}`}>
        <div className="opening-leaf"><Leaf className="w-16 h-16" /></div>
        <p className="text-[3.4rem] leading-none font-extrabold tracking-wide opening-name"><AppName /></p>
        <p className="absolute top-full inset-x-0 mt-4 text-center text-lg font-medium text-muted whitespace-nowrap opening-by">By Adam Haziq</p>
      </div>
      <p role="status" className="absolute bottom-16 inset-x-0 text-center text-sm text-muted">{shown && !ready ? TRANSLATIONS[lang].loadingApp : ''}</p>
    </div>
  );
}
