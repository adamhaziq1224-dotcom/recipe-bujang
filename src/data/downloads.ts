import { apiUrl } from '../native/api';
import { addDownloadedRecipes, getDownloads } from './db';
import type { Allergen, Category, Recipe } from './types';

/**
 * "Load More Recipes". The app asks our server, and the server reads the files from Google Drive,
 * so no Google address or credential is stored in the app.
 */
interface DatasetFile {
  file: string;
  version: number;
  count: number;
  bytes: number;
  sha256: string;
}

interface Manifest {
  format: number;
  version: string;
  countries: Record<string, DatasetFile[]>;
}

export type DownloadProblem = 'offline' | 'failed' | 'invalid';

export class DownloadError extends Error {
  constructor(public readonly problem: DownloadProblem, detail = '') {
    super(`${problem} ${detail}`.trim());
  }
}

export type DownloadStage = { stage: 'checking' } | { stage: 'downloading'; percent: number } | { stage: 'saving' };

const SUPPORTED_FORMAT = 1;
const TIMEOUT_MS = 90_000; // The free server may need a minute to wake up.

const CATEGORIES: Category[] = ['rice', 'noodles', 'meat', 'seafood', 'vegetable', 'soup', 'bread', 'snack', 'dessert', 'breakfast'];
const ALLERGENS: Allergen[] = ['egg', 'fish', 'shellfish', 'peanut', 'nuts', 'milk', 'gluten', 'soy', 'sesame', 'pork', 'alcohol'];

const isOffline = (): boolean => navigator.onLine === false;

async function request(path: string): Promise<Response> {
  if (isOffline()) throw new DownloadError('offline');
  try {
    const res = await fetch(apiUrl(path), { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!res.ok) throw new DownloadError('failed', String(res.status));
    return res;
  } catch (error) {
    if (error instanceof DownloadError) throw error;
    throw new DownloadError(isOffline() ? 'offline' : 'failed', String(error));
  }
}

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isTextList = (v: unknown, min: number): v is string[] => Array.isArray(v) && v.length >= min && v.every(isText);
const isPhoto = (v: any) =>
  v === null || (/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(v?.src) && isText(v.author) && isText(v.licence) && /^https:\/\//.test(v.page));

/** A recipe is accepted only when both languages are complete and it belongs to the requested country. */
export function isValidRecipe(r: any, country: string): r is Recipe {
  return (
    !!r && /^[a-z]{2,3}-[a-z0-9-]+$/.test(r.id) && r.country === country &&
    CATEGORIES.includes(r.category) && ['easy', 'medium', 'hard'].includes(r.difficulty) &&
    Number.isFinite(r.servings) && r.servings > 0 && Number.isFinite(r.prepMin) && Number.isFinite(r.cookMin) &&
    Array.isArray(r.contains) && r.contains.every((c: any) => ALLERGENS.includes(c)) &&
    (['ms', 'en'] as const).every(
      (l) => isText(r.name?.[l]) && isText(r.about?.[l]) && isText(r.origin?.[l]) &&
        isTextList(r.ingredients?.[l], 2) && isTextList(r.steps?.[l], 2)
    ) &&
    r.ingredients.ms.length === r.ingredients.en.length && r.steps.ms.length === r.steps.en.length &&
    isText(r.source?.type) && isPhoto(r.image)
  );
}

async function readWithProgress(res: Response, total: number, report: (percent: number) => void): Promise<Uint8Array> {
  const reader = res.body!.getReader();
  const parts: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value);
    received += value.length;
    report(total ? Math.min(100, Math.round((received / total) * 100)) : 0);
  }
  const all = new Uint8Array(received);
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
}

async function sha256(data: Uint8Array): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', data as BufferSource);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Downloads the next file for one country.
 * Returns how many recipes were new, or null when the device already has everything.
 */
export async function loadMoreRecipes(country: string, report: (stage: DownloadStage) => void): Promise<number | null> {
  report({ stage: 'checking' });
  const manifest: Manifest = await (await request('/api/datasets/manifest')).json().catch(() => null);
  if (!manifest?.countries || manifest.format !== SUPPORTED_FORMAT) throw new DownloadError('invalid', 'manifest');

  const have = new Map((await getDownloads()).map((d) => [d.key, d.version]));
  const next = (manifest.countries[country] || []).find((f) => (have.get(`${country}/${f.file}`) ?? 0) < f.version);
  if (!next) return null;

  report({ stage: 'downloading', percent: 0 });
  const res = await request(`/api/datasets/${country}/${next.file}`);
  let data: Uint8Array;
  try {
    data = await readWithProgress(res, next.bytes, (percent) => report({ stage: 'downloading', percent }));
  } catch (error) {
    throw new DownloadError(isOffline() ? 'offline' : 'failed', String(error));
  }

  report({ stage: 'saving' });
  if ((await sha256(data)) !== next.sha256) throw new DownloadError('invalid', 'checksum');
  let recipes: unknown;
  try {
    recipes = JSON.parse(new TextDecoder().decode(data));
  } catch {
    throw new DownloadError('invalid', 'json');
  }
  if (!Array.isArray(recipes) || !recipes.every((r) => isValidRecipe(r, country))) throw new DownloadError('invalid', 'recipe');

  return addDownloadedRecipes(recipes, { key: `${country}/${next.file}`, country, file: next.file, version: next.version });
}
