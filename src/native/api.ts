import { Capacitor } from '@capacitor/core';

// The website is served by server.ts itself, so a relative URL works there.
// The Android app has no server inside it, so it needs the full address of one:
// - VITE_API_BASE_URL (in .env) for a hosted server, e.g. https://my-server.example.com
// - `--mode localtest` for a server on this PC, reached through `adb reverse tcp:3000 tcp:3000`
const API_BASE_URL = Capacitor.isNativePlatform()
  ? (import.meta.env.MODE === 'localtest' ? 'http://127.0.0.1:3000' : import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
  : '';

/** Thrown when the Android app was built without a server address. */
export class ServerNotConfiguredError extends Error {}

export function apiUrl(path: string): string {
  if (!API_BASE_URL && Capacitor.isNativePlatform()) throw new ServerNotConfiguredError();
  return `${API_BASE_URL}${path}`;
}

/**
 * A free host puts the server to sleep when nobody uses it, and waking it takes about a minute.
 * Calling this when the app opens means it is usually ready before the first AI recipe.
 */
export function wakeServer(): void {
  if (!API_BASE_URL) return;
  void fetch(`${API_BASE_URL}/api/health`).catch(() => {});
}
