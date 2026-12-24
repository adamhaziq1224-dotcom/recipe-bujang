import { Capacitor, registerPlugin } from '@capacitor/core';
import { getPreference, setPreference } from '../data/db';

/**
 * Small touch signals. On Android they go through the system (HapticsPlugin.java), so they feel like the rest of
 * the phone and stay silent when touch feedback is turned off there. The app has its own switch in Settings.
 */
export type Touch = 'tick' | 'select' | 'long' | 'success' | 'reject';

const plugin = registerPlugin<{ play: (o: { kind: Touch }) => Promise<void> }>('RasaHaptics');
const WEB_MS: Record<Touch, number | number[]> = { tick: 6, select: 10, long: 18, success: [10, 50, 14], reject: [18, 40, 18] };

let on = true;
void getPreference('haptics', true).then((v) => { on = v; }, () => {});

export const hapticsOn = () => on;
export async function setHaptics(value: boolean): Promise<void> {
  on = value;
  if (value) haptic('select');
  await setPreference('haptics', value);
}

export function haptic(kind: Touch): void {
  if (!on) return;
  if (Capacitor.isNativePlatform()) void plugin.play({ kind }).catch(() => {});
  else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(WEB_MS[kind]);
}
