import extraPhotos from './extraPhotos.json';
import type { Recipe, StoredRecipe } from './types';

/**
 * Local database (IndexedDB). It works offline and is the same on Android and the website.
 *
 * To change the structure, add a new step to MIGRATIONS. Never edit an old step:
 * phones that already have the app only run the steps they have not run yet.
 */
const EXTRA_PHOTOS = extraPhotos as Record<string, StoredRecipe['image']>;
const DB_NAME = 'pantry-pintar';

export interface DownloadRecord {
  /** "<country>/<file>", for example "MY/recipes_001.json". */
  key: string;
  country: string;
  file: string;
  version: number;
  added: number;
  downloadedAt: number;
}

export interface FavouriteRecord {
  uid: string;
  id: string;
  savedAt: number;
  data: Record<string, any>;
}

type Migration = (db: IDBDatabase, tx: IDBTransaction) => void;

const MIGRATIONS: Migration[] = [
  (db) => {
    const recipes = db.createObjectStore('recipes', { keyPath: 'id' });
    recipes.createIndex('country', 'country');
    recipes.createIndex('origin_set', 'origin_set');
    db.createObjectStore('downloads', { keyPath: 'key' }).createIndex('country', 'country');
    db.createObjectStore('datasetVersions', { keyPath: 'name' });
    db.createObjectStore('preferences', { keyPath: 'name' });
    db.createObjectStore('favourites', { keyPath: ['uid', 'id'] }).createIndex('uid', 'uid');
  },
];

let opening: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, MIGRATIONS.length);
    request.onupgradeneeded = (event) => {
      for (let v = event.oldVersion; v < MIGRATIONS.length; v++) MIGRATIONS[v](request.result, request.transaction!);
    };
    request.onsuccess = () => {
      // Another tab wants to upgrade: let it, and reopen on the next call.
      request.result.onversionchange = () => {
        request.result.close();
        opening = null;
      };
      resolve(request.result);
    };
    request.onerror = () => {
      opening = null;
      reject(request.error);
    };
  });
  return opening;
}

const result = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const finished = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

async function store(name: string, mode: IDBTransactionMode = 'readonly') {
  return (await open()).transaction(name, mode).objectStore(name);
}

/** Same dish with different spelling, accents or spacing gives the same key. */
export function nameKey(name: string): string {
  return name.toLowerCase().normalize('NFD').replace(/\(.*?\)/g, '').replace(/[^\p{L}\p{N}]/gu, '');
}

// ---------------------------------------------------------------- recipes

export async function getAllRecipes(): Promise<StoredRecipe[]> {
  const recipes: StoredRecipe[] = await result((await store('recipes')).getAll());
  // Photos of downloaded recipes that are packed in the app: they are ready at once and do not need Wikimedia.
  return recipes.map((r) => (r.image?.online ? { ...r, image: { ...r.image, src: `/photos-online/${r.id}.webp` } } : !(r.id in EXTRA_PHOTOS) || r.image?.src.startsWith('/') ? r : { ...r, image: EXTRA_PHOTOS[r.id] }));
}

export async function getRecipe(id: string): Promise<StoredRecipe | undefined> {
  return result((await store('recipes')).get(id));
}

interface SeedIndex {
  version: string;
  countries: Record<string, number>;
}

/** Copies the recipes packed in the app into the database, once per app version. */
export async function seedBuiltInRecipes(): Promise<void> {
  const res = await fetch('/data/recipes/index.json');
  if (!res.ok) throw new Error(`Recipe index: ${res.status}`);
  const index: SeedIndex = await res.json();
  const known = await result<{ version: string } | undefined>((await store('datasetVersions')).get('built-in'));
  if (known?.version === index.version) return;

  const sets = await Promise.all(
    Object.keys(index.countries).map(async (country) => {
      const file = await fetch(`/data/recipes/${country}.json`);
      if (!file.ok) throw new Error(`Recipes for ${country}: ${file.status}`);
      return (await file.json()) as Recipe[];
    })
  );
  const fresh = sets.flatMap((set) => set.map((r, order) => ({ ...r, order })));
  const freshIds = new Set(fresh.map((r) => r.id));

  const db = await open();
  const tx = db.transaction(['recipes', 'datasetVersions'], 'readwrite');
  const recipes = tx.objectStore('recipes');
  const oldIds = recipes.index('origin_set').getAllKeys('built-in');
  // Earlier versions had a few recipes with pork or alcohol, some of them downloaded.
  const everything = recipes.getAll();
  everything.onsuccess = () => {
    for (const r of everything.result) if (!freshIds.has(r.id) && r.contains?.some((c: string) => c === 'pork' || c === 'alcohol')) recipes.delete(r.id);
  };
  oldIds.onsuccess = () => {
    for (const id of oldIds.result) if (!freshIds.has(String(id))) recipes.delete(id);
    for (const r of fresh) recipes.put({ ...r, origin_set: 'built-in' } satisfies StoredRecipe);
    tx.objectStore('datasetVersions').put({ name: 'built-in', version: index.version });
  };
  await finished(tx);
}

/** Adds downloaded recipes and records the download in one step, so a failure leaves nothing half done. */
export async function addDownloadedRecipes(
  incoming: Recipe[],
  record: Omit<DownloadRecord, 'added' | 'downloadedAt'>
): Promise<number> {
  const existing = await getAllRecipes();
  const byId = new Map(existing.map((r) => [r.id, r]));
  const names = new Map<string, string>();
  for (const r of existing) {
    names.set(`${r.country}:${nameKey(r.name.ms)}`, r.id);
    names.set(`${r.country}:${nameKey(r.name.en)}`, r.id);
  }

  const accepted: Recipe[] = [];
  let added = 0;
  for (const r of incoming) {
    const old = byId.get(r.id);
    if (old?.origin_set === 'built-in') continue;
    const keys = [`${r.country}:${nameKey(r.name.ms)}`, `${r.country}:${nameKey(r.name.en)}`];
    if (keys.some((k) => names.has(k) && names.get(k) !== r.id)) continue;
    keys.forEach((k) => names.set(k, r.id));
    // A recipe can be in a country file and in a collection file. It keeps the tags of both.
    accepted.push(old?.collections ? { ...r, collections: { ...old.collections, ...r.collections } } : r);
    if (!old) added++;
  }

  const tx = (await open()).transaction(['recipes', 'downloads'], 'readwrite');
  for (const [i, r] of accepted.entries()) {
    tx.objectStore('recipes').put({ ...r, origin_set: 'downloaded', order: 1000 + existing.length + i } satisfies StoredRecipe);
  }
  tx.objectStore('downloads').put({ ...record, added, downloadedAt: Date.now() } satisfies DownloadRecord);
  await finished(tx);
  return added;
}

export async function getDownloads(): Promise<DownloadRecord[]> {
  return result((await store('downloads')).getAll());
}

/** Removes downloaded recipes only. Built-in recipes, favourites and preferences stay. */
export async function clearDownloadedRecipes(): Promise<void> {
  const tx = (await open()).transaction(['recipes', 'downloads'], 'readwrite');
  const recipes = tx.objectStore('recipes');
  const ids = recipes.index('origin_set').getAllKeys('downloaded');
  ids.onsuccess = () => ids.result.forEach((id) => recipes.delete(id));
  tx.objectStore('downloads').clear();
  await finished(tx);
}

// ------------------------------------------------------------ preferences

export async function getPreference<T>(name: string, fallback: T): Promise<T> {
  const row = await result<{ value: T } | undefined>((await store('preferences')).get(name));
  return row ? row.value : fallback;
}

export async function setPreference(name: string, value: unknown): Promise<void> {
  await result((await store('preferences', 'readwrite')).put({ name, value }));
}

// ------------------------------------------------------------- favourites

/** Newest first. */
export async function getFavourites(uid: string): Promise<FavouriteRecord[]> {
  const rows: FavouriteRecord[] = await result((await store('favourites')).index('uid').getAll(uid));
  return rows.sort((a, b) => b.savedAt - a.savedAt);
}

export async function putFavourite(row: FavouriteRecord): Promise<void> {
  await result((await store('favourites', 'readwrite')).put(row));
}

export async function deleteFavourite(uid: string, id: string): Promise<void> {
  await result((await store('favourites', 'readwrite')).delete([uid, id]));
}

/** Replaces the offline copy of an account's saved recipes with what the server returned. */
export async function replaceFavourites(uid: string, rows: FavouriteRecord[]): Promise<void> {
  const tx = (await open()).transaction('favourites', 'readwrite');
  const favourites = tx.objectStore('favourites');
  const keys = favourites.index('uid').getAllKeys(uid);
  keys.onsuccess = () => {
    keys.result.forEach((k) => favourites.delete(k));
    rows.forEach((r) => favourites.put(r));
  };
  await finished(tx);
}
