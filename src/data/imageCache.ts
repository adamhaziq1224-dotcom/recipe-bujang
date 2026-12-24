import { getPreference, setPreference } from './db';

/**
 * Keeps photos of downloaded recipes on the device, up to a limit the user chooses.
 * Photos of built-in recipes are packed inside the app and never come through here.
 */
const CACHE = 'recipe-photos-v1';
export const IMAGE_LIMITS_MB = [25, 50, 100] as const;
const DEFAULT_LIMIT_MB = 50;

interface Entry {
  url: string;
  size: number;
  usedAt: number;
}

const supported = typeof caches !== 'undefined';
const objectUrls = new Map<string, string>();
let entries: Promise<Entry[]> | null = null;
const loadEntries = () => (entries ??= getPreference<Entry[]>('photoCache', []));

export const getImageLimitMb = () => getPreference<number>('photoLimitMb', DEFAULT_LIMIT_MB);

export async function setImageLimitMb(mb: number): Promise<void> {
  await setPreference('photoLimitMb', mb);
  await trim();
}

export async function imageCacheBytes(): Promise<number> {
  return (await loadEntries()).reduce((sum, e) => sum + e.size, 0);
}

/** Removes the photos that have not been looked at for the longest time. */
async function trim(): Promise<void> {
  const limit = (await getImageLimitMb()) * 1024 * 1024;
  const list = (await loadEntries()).sort((a, b) => b.usedAt - a.usedAt);
  let total = 0;
  const keep: Entry[] = [];
  const drop: Entry[] = [];
  for (const e of list) {
    total += e.size;
    (total <= limit ? keep : drop).push(e);
  }
  if (drop.length) {
    const cache = await caches.open(CACHE);
    await Promise.all(drop.map((e) => cache.delete(e.url)));
  }
  entries = Promise.resolve(keep);
  await setPreference('photoCache', keep);
}

/** Address to show for a photo: from the device if it is there, otherwise downloaded once. */
export async function resolveImage(src: string): Promise<string> {
  if (src.startsWith('/') || !supported) return src;
  const ready = objectUrls.get(src);
  if (ready) return ready;

  const cache = await caches.open(CACHE);
  let response = await cache.match(src);
  const list = await loadEntries();
  if (response) {
    const entry = list.find((e) => e.url === src);
    if (entry) entry.usedAt = Date.now();
  } else {
    response = await fetch(src);
    if (!response.ok) throw new Error(`Photo: ${response.status}`);
    await cache.put(src, response.clone());
  }
  const blob = await response.blob();
  if (!list.some((e) => e.url === src)) {
    list.push({ url: src, size: blob.size, usedAt: Date.now() });
    await trim();
  }
  const url = URL.createObjectURL(blob);
  objectUrls.set(src, url);
  return url;
}

export async function clearImageCache(): Promise<void> {
  if (supported) await caches.delete(CACHE);
  objectUrls.forEach((url) => URL.revokeObjectURL(url));
  objectUrls.clear();
  entries = Promise.resolve([]);
  await setPreference('photoCache', []);
}
