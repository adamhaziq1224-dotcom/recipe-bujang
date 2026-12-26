import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { useEffect, useState } from 'react';
import { calm } from '../logic/motion';
import { TRANSLATIONS } from '../utils/translations';
import { AppName, Leaf } from './ui';

/** How long the opening screen stays, fade included. */
const SHOW_MS = 2000;
const FADE_MS = 300;

/**
 * The logo, the name and who made the app. It lies over the app while that loads underneath, so the wait is not added
 * to the loading time. When loading takes longer than the opening screen, it stays and says so.
 */
export function Opening({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [shown, setShown] = useState(false);
  const leaving = shown && ready;
  useEffect(() => {
    if (Capacitor.isNativePlatform()) void SplashScreen.hide({ fadeOutDuration: 0 });
    const timer = window.setTimeout(() => setShown(true), calm() ? SHOW_MS : SHOW_MS - FADE_MS);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(onDone, calm() ? 0 : FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);
  const lang = localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms';
  return (
    <div className={`fixed inset-0 z-50 bg-paper flex items-center justify-center transition-opacity duration-300 ${leaving ? 'opacity-0' : ''}`}>
      {/* The first row is in the exact middle, where Android's start screen shows the leaf. */}
      <div className="relative flex items-center gap-3 text-brand">
        <Leaf className="w-16 h-16 opening-leaf" />
        <p className="text-[3.4rem] leading-none font-extrabold tracking-wide opening-name"><AppName /></p>
        <p className="absolute top-full inset-x-0 mt-4 text-center text-lg font-medium text-muted whitespace-nowrap opening-by">By Adam Haziq</p>
      </div>
      <p role="status" className="absolute bottom-16 inset-x-0 text-center text-sm text-muted">{shown && !ready ? TRANSLATIONS[lang].loadingApp : ''}</p>
    </div>
  );
}
