import { useEffect, useMemo, useState } from 'react';
import { getPreference } from '../data/db';
import { refreshViral, VIRAL_CHOICE, ViralChoice } from '../data/downloads';
import type { StoredRecipe } from '../data/types';
import packed from '../data/viralFeatured.json';

export interface Viral {
  /** Every recipe of the collection on this device. The hand-picked ones come first. */
  all: StoredRecipe[];
  /** The hand-picked recipes for the home page. */
  featured: StoredRecipe[];
}

const LEAST = 6;
const MOST = 8;

/**
 * The Viral Food collection. The choice packed in the app is shown at once. A newer choice from Google Drive
 * replaces it quietly, so the collection can change without a new APK.
 */
export function useViral(recipes: StoredRecipe[], ready: boolean, reload: () => Promise<void>): Viral {
  const [choice, setChoice] = useState<ViralChoice>(packed);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    const newest = (c: ViralChoice) => active && setChoice((now) => (c.version > now.version ? c : now));
    void (async () => {
      const known = await getPreference<ViralChoice>(VIRAL_CHOICE, packed);
      newest(known);
      const fresh = await refreshViral(Math.max(known.version, packed.version));
      if (!fresh) return;
      await reload();
      newest(fresh);
    })().catch((error) => console.warn('Viral Food was not refreshed:', error));
    return () => { active = false; };
  }, [ready]);

  return useMemo(() => {
    const tagged = recipes.filter((r) => r.collections?.viral);
    const byId = new Map(recipes.map((r) => [r.id, r]));
    const chosen = choice.featured.map((id) => byId.get(id)).filter((r) => !!r);
    const rest = tagged.filter((r) => !chosen.includes(r));
    const spare = rest.filter((r) => r.image).slice(0, Math.max(0, LEAST - chosen.length));
    return { all: [...chosen, ...rest], featured: [...chosen, ...spare].slice(0, MOST) };
  }, [recipes, choice]);
}
