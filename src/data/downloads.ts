import { apiUrl } from '../native/api';
import { keepPhotos } from './imageCache';
import { addDownloadedRecipes, getAllRecipes, getDownloads, setPreference } from './db';
import { Allergen, Category, Course, COURSES, Recipe, VIRAL_GROUPS, ViralGroup } from './types';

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

const CATEGORIES: Category[] = ['rice', 'noodles', 'meat', 'seafood', 'vegetable', 'soup', 'bread', 'snack', 'dessert', 'breakfast', 'drink', 'sauce'];
const ALLERGENS: Allergen[] = ['egg', 'fish', 'shellfish', 'peanut', 'nuts', 'milk', 'gluten', 'soy', 'sesame'];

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
export function isValidRecipe(r: any, country = r?.country): r is Recipe {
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
    isText(r.source?.type) && isPhoto(r.image) && (r.course === undefined || COURSES.includes(r.course)) &&
    (r.collections?.viral === undefined || (Array.isArray(r.collections.viral) && r.collections.viral.every((g: any) => VIRAL_GROUPS.includes(g))))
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

/** Version of every recipe file on this device: downloaded, or packed in the app. */
export async function haveVersions(): Promise<(key: string) => number> {
  const packed: Record<string, number> = await fetch('/data/recipes/index.json').then((r) => r.json()).then((i) => i.packed ?? {}, () => ({}));
  const downloaded = new Map((await getDownloads()).map((d) => [d.key, d.version]));
  return (key) => Math.max(packed[key] ?? 0, downloaded.get(key) ?? 0);
}

/**
 * Downloads the next file for one country.
 * Returns how many recipes were new, or null when the device already has everything.
 */
export async function loadMoreRecipes(country: string, report: (stage: DownloadStage) => void): Promise<number | null> {
  report({ stage: 'checking' });
  const manifest: Manifest = await (await request('/api/datasets/manifest')).json().catch(() => null);
  if (!manifest?.countries || manifest.format !== SUPPORTED_FORMAT) throw new DownloadError('invalid', 'manifest');

  const have = await haveVersions();
  const next = (manifest.countries[country] || []).find((f) => have(`${country}/${f.file}`) < f.version);
  if (!next) return null;

  return download(next, country, `/api/datasets/${country}/${next.file}`, (r) => isValidRecipe(r, country), report);
}

/** Downloads one file, checks it and stores it. Nothing is kept when anything is wrong. */
async function download(next: DatasetFile, owner: string, path: string, isValid: (r: unknown) => boolean, report: (stage: DownloadStage) => void, key = `${owner}/${next.file}`): Promise<number> {
  report({ stage: 'downloading', percent: 0 });
  const res = await request(path);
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
  if (!Array.isArray(recipes) || !recipes.every(isValid)) throw new DownloadError('invalid', 'recipe');

  const added = await addDownloadedRecipes(recipes, { key, country: owner, file: next.file, version: next.version });
  void keepPhotos(recipes as Recipe[]);
  return added;
}

// ------------------------------------------------------------- Viral Food

/** Which recipes are on the home page. Chosen by hand. */
export interface ViralChoice {
  version: number;
  featured: string[];
}

interface ViralManifest extends ViralChoice {
  format: number;
  files: (DatasetFile & { groups: ViralGroup[]; ids: string[] })[];
}

/** Preference with the newest choice that was read from Google Drive. */
export const VIRAL_CHOICE = 'viralChoice';
const VIRAL = 'viral';

async function viralManifest(): Promise<ViralManifest> {
  const m = await (await request('/api/collections/viral/manifest')).json().catch(() => null);
  if (m?.format !== SUPPORTED_FORMAT || !Array.isArray(m.files) || !Array.isArray(m.featured) || !Number.isFinite(m.version)) throw new DownloadError('invalid', 'manifest');
  return m;
}

const downloadViral = (file: DatasetFile, report: (stage: DownloadStage) => void) =>
  download(file, VIRAL, `/api/collections/viral/${file.file}`, (r) => isValidRecipe(r), report);

/** The next file of the collection. Files with the chosen group come first. Returns the same as loadMoreRecipes. */
export async function loadMoreViral(group: ViralGroup | 'all', report: (stage: DownloadStage) => void): Promise<number | null> {
  report({ stage: 'checking' });
  const { files } = await viralManifest();
  const have = await haveVersions();
  const open = files.filter((f) => have(`${VIRAL}/${f.file}`) < f.version);
  const next = open.find((f) => group !== 'all' && f.groups.includes(group)) ?? open[0];
  return next ? downloadViral(next, report) : null;
}

/**
 * Looks for a newer choice of featured recipes. When one of them is not on the device yet, its file is downloaded too.
 * Returns the new choice, or null when nothing changed.
 */
export async function refreshViral(known: number): Promise<ViralChoice | null> {
  if (isOffline()) return null;
  const { version, featured, files } = await viralManifest();
  if (version <= known) return null;
  const onDevice = new Set((await getAllRecipes()).map((r) => r.id));
  for (const file of files) {
    if (featured.some((id) => !onDevice.has(id) && file.ids.includes(id))) await downloadViral(file, () => {});
  }
  const choice = { version, featured };
  await setPreference(VIRAL_CHOICE, choice);
  return choice;
}

// ------------------------------------------------- one country, one type of food

interface LibraryManifest {
  format: number;
  countries: Record<string, (DatasetFile & { course: Course })[]>;
}

/**
 * The next file of a country for one type of food. With "all", the files come one after the other.
 * Only that file is downloaded. Returns the same as loadMoreRecipes.
 */
export async function loadMoreOfCountry(country: string, course: Course | 'all', report: (stage: DownloadStage) => void): Promise<number | null> {
  report({ stage: 'checking' });
  const manifest: LibraryManifest | null = await (await request('/api/library/manifest')).json().catch(() => null);
  if (!manifest?.countries || manifest.format !== SUPPORTED_FORMAT) throw new DownloadError('invalid', 'library');
  const have = await haveVersions();
  const wanted = (manifest.countries[country] ?? []).filter((f) => (course === 'all' || f.course === course) && have(`lib/${country}/${f.file}`) < f.version);
  // A file can hold only recipes that are already in the app. Then the same tap goes on to the next file.
  for (const next of wanted) {
    const added = await download(next, country, `/api/library/${country}/${next.file}`, (r) => isValidRecipe(r, country), report, `lib/${country}/${next.file}`);
    if (added) return added;
  }
  return course === 'all' ? loadMoreRecipes(country, report) : null;
}
