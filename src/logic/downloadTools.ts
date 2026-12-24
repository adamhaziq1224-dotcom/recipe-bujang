import { getAllRecipes, getDownloads } from '../data/db';
import { apiUrl } from '../native/api';

/** Removes downloaded recipes, for one country or all of them. Recipes the user saved stay on the device. */
export async function removeDownloads(savedIds: Set<string>, country?: string): Promise<void> {
  const [recipes, downloads] = await Promise.all([getAllRecipes(), getDownloads()]);
  const mine = (c: string) => !country || c === country;
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('pantry-pintar');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(['recipes', 'downloads'], 'readwrite');
      const gone = recipes.filter((r) => r.origin_set === 'downloaded' && mine(r.country) && !savedIds.has(r.id));
      gone.forEach((r) => tx.objectStore('recipes').delete(r.id));
      // A collection file has recipes of several countries. Forgetting it lets the user download them again.
      const collection = gone.some((r) => r.collections?.viral);
      downloads.filter((d) => mine(d.country) || (collection && d.country === 'viral')).forEach((d) => tx.objectStore('downloads').delete(d.key));
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

/** Countries with recipe files that this device does not have yet, or has in an older version. */
export async function findUpdates(): Promise<{ country: string; count: number }[]> {
  const res = await fetch(apiUrl('/api/datasets/manifest'), { signal: AbortSignal.timeout(90_000) });
  const manifest = res.ok ? await res.json() : null;
  if (!manifest?.countries) throw new Error(`Manifest: ${res.status}`);
  const have = new Map((await getDownloads()).map((d) => [d.key, d.version]));
  return Object.entries(manifest.countries as Record<string, { file: string; version: number; count: number }[]>)
    .map(([country, files]) => ({
      country,
      count: files.filter((f) => (have.get(`${country}/${f.file}`) ?? 0) < f.version).reduce((sum, f) => sum + f.count, 0),
    }))
    .filter((u) => u.count > 0);
}
