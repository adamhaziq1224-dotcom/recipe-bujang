import { useEffect, useRef } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

type BackHandler = { current: () => void };

// Open screens, oldest first. The Android back button closes the newest one.
const openScreens: BackHandler[] = [];

if (Capacitor.isNativePlatform()) {
  void CapacitorApp.addListener('backButton', () => {
    const top = openScreens[openScreens.length - 1];
    if (top) {
      top.current();
    } else {
      void CapacitorApp.minimizeApp();
    }
  });
}

/** While `isOpen` is true, the Android back button calls `onBack`. Does nothing on the web. */
export function useAndroidBack(isOpen: boolean, onBack: () => void) {
  const handler = useRef(onBack);
  handler.current = onBack;

  useEffect(() => {
    if (!isOpen) return;
    openScreens.push(handler);
    return () => {
      const index = openScreens.indexOf(handler);
      if (index !== -1) openScreens.splice(index, 1);
    };
  }, [isOpen]);
}
