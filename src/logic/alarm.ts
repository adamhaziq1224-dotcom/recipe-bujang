import { useEffect, useState } from 'react';
import { getPreference } from '../data/db';

export interface AlertSettings { sound: boolean; vibrate: boolean }
export const DEFAULT_ALERTS: AlertSettings = { sound: true, vibrate: true };

let audio: AudioContext | null = null;
/** Phones only allow sound after a tap, so this runs when the timer is started. */
export function prepareSound(): void {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    // No sound on this device: the message and vibration still work.
  }
}

export async function ring(): Promise<void> {
  const settings = await getPreference('timerAlerts', DEFAULT_ALERTS).catch(() => DEFAULT_ALERTS);
  if (settings.vibrate) navigator.vibrate?.([400, 200, 400, 200, 400]);
  if (!settings.sound || !audio) return;
  for (let i = 0; i < 6; i++) {
    const at = audio.currentTime + i * 0.45;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = i % 2 ? 880 : 1175;
    volume.gain.setValueAtTime(0.25, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.35);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.36);
  }
}

/** Keeps the screen on while the page is open. Returns whether the device agreed. */
export function useScreenOn(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let open = true;
    const ask = async () => {
      if (document.visibilityState !== 'visible' || !('wakeLock' in navigator)) return;
      try {
        const got = await navigator.wakeLock.request('screen');
        if (!open) return void got.release();
        lock = got;
        setOn(true);
      } catch {
        setOn(false);
      }
    };
    void ask();
    // Android drops it when the app is hidden.
    document.addEventListener('visibilitychange', ask);
    return () => {
      open = false;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, []);
  return on;
}
