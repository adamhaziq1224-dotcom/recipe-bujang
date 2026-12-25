import { apiUrl } from '../native/api';
import { getPreference, setPreference } from './db';
import type { Recipe } from './types';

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

/** Photos of newer countries. They are on our own website and not in the app, so the app stays small. */
const ONLINE = '/photos-online/';
export const isOnline = (src: string) => src.startsWith(ONLINE);
export const onlinePhoto = (id: string) => `${ONLINE}${id}.webp`;
/** Address of the sharp copy of a photo that is packed in the app or on our website. */
export const sharpOnline = (src: string) => `${ONLINE}large/${src.slice(src.lastIndexOf('/') + 1)}`;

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
export async function resolveImage(photo: string): Promise<string> {
  const src = isOnline(photo) ? apiUrl(photo) : photo;
  return supported && (isOnline(photo) || !photo.startsWith('/')) ? stored(src) : src;
}

/** Saves the photos of recipes that were just downloaded, so they can also be seen without internet. */
export async function keepPhotos(recipes: Recipe[]): Promise<void> {
  for (const r of recipes) if (r.image?.online) await resolveImage(onlinePhoto(r.id)).catch(() => {});
}

async function stored(src: string): Promise<string> {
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
