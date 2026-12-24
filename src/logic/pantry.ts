import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPreference, nameKey, setPreference } from '../data/db';
import type { Bilingual, Recipe } from '../data/types';
import type { Language } from '../utils/translations';
import { getIngredient, INGREDIENTS, readIngredientLine, Unit, WATER } from './ingredients';

/** An ingredient by its id, so its name follows the app language. */
export interface Named {
  /** An id from the ingredient list, or "own:<name>" for something that is not on it. */
  id: string;
  /** Only for something the user typed: it has one name in every language. */
  name?: string;
  /** Only for something taken from a recipe, where both names are known. */
  names?: Bilingual;
}

/** What the user has at home. Kept in the local database, on this device only. */
export interface PantryItem extends Named {
  /** Null when the user did not give an amount. */
  amount: number | null;
  unit: Unit;
  /** Warn when the amount is this or less. Missing: the usual level for the unit. 0: never. */
  low?: number;
}

/** The usual level for "running low", in the unit of the item. Packs and bottles have none: one can be full or nearly empty. */
export const USUAL_LOW: Partial<Record<Unit, number>> = { g: 100, ml: 100, kg: 0.25, l: 0.25, pcs: 2, cup: 0.5, tbsp: 2, tsp: 2 };

/** Based on the amount the user entered. An item without an amount is never "low". */
export function isLow(item: PantryItem): boolean {
  const level = item.low ?? USUAL_LOW[item.unit] ?? 0;
  return item.amount !== null && level > 0 && item.amount <= level;
}

const KEY = 'pantryItems';

export const pantryName = (item: Named, lang: Language) => getIngredient(item.id)?.name[lang] ?? item.names?.[lang] ?? item.name ?? '';

/** Short Malay words people type, for ingredients whose listed name is longer. */
const SHORT: Record<string, string> = { cili: 'chilli', cilimerah: 'chilli', cilipadi: 'chilli', minyak: 'oil', bawang: 'onion', tepung: 'flour', keju: 'cheese', mi: 'noodles', mee: 'noodles', limau: 'lime', stok: 'chicken-stock' };

/** "Telur", "eggs" and "Egg" all give the listed ingredient, so it cannot be added twice under different names. */
export function itemIdFor(typed: string): string {
  const key = nameKey(typed);
  const known = INGREDIENTS.find((i) => nameKey(i.name.ms) === key || i.words.some((w) => nameKey(w) === key));
  return known?.id ?? (getIngredient(SHORT[key] ?? '') ? SHORT[key] : `own:${key}`);
}

/** Reads "egg, tofu" typed by the user. Known ingredients get their listed id. */
export function readTyped(text: string): Named[] {
  return text.split(',').map((w) => w.trim().slice(0, 60)).filter((w) => nameKey(w)).map((w) => {
    const id = itemIdFor(w);
    return id.startsWith('own:') ? { id, name: w[0].toUpperCase() + w.slice(1) } : { id };
  });
}

export interface Pantry {
  items: PantryItem[];
  ready: boolean;
  has: (id: string) => boolean;
  /** Adds new items, and replaces the amount of items that are already there. */
  put: (items: PantryItem[]) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  /** Puts back items that were just removed. */
  restore: (items: PantryItem[]) => Promise<void>;
}

export function usePantry(onError: () => void): Pantry {
  const [items, setItems] = useState<PantryItem[]>([]);
  const [ready, setReady] = useState(false);
  const latest = useRef(items);
  latest.current = items;

  useEffect(() => {
    getPreference<PantryItem[]>(KEY, []).then(setItems, onError).finally(() => setReady(true));
  }, []);

  const save = useCallback(async (next: PantryItem[]) => {
    try {
      await setPreference(KEY, next);
      latest.current = next;
      setItems(next);
    } catch (error) {
      console.error('Pantry not saved:', error);
      onError();
      throw error;
    }
  }, [onError]);

  return useMemo(() => {
    const ids = new Set(items.map((i) => i.id));
    return {
      items,
      ready,
      has: (id) => ids.has(id),
      put: (incoming) => {
        const changed = new Map(incoming.map((i) => [i.id, i]));
        const now = latest.current;
        return save([...now.map((i) => changed.get(i.id) ?? i), ...[...changed.values()].filter((i) => !now.some((x) => x.id === i.id))]);
      },
      remove: (gone) => save(latest.current.filter((i) => !gone.includes(i.id))),
      // Runs from a message shown earlier, so it reads the newest list.
      restore: (removed) => save([...latest.current, ...removed.filter((r) => !latest.current.some((i) => i.id === r.id))]),
    };
  }, [items, ready, save]);
}

// --------------------------------------------------------------- matching

/** "water" needs nothing, "have" is in the pantry, "missing" is not. */
export type LineStatus = 'water' | 'have' | 'missing';

const LINES = new WeakMap<Recipe, string[][]>();
function lineIds(recipe: Recipe): string[][] {
  let ids = LINES.get(recipe);
  if (!ids) LINES.set(recipe, (ids = recipe.ingredients.en.map(readIngredientLine)));
  return ids;
}

export function lineStatuses(recipe: Recipe, items: PantryItem[]): LineStatus[] {
  const listed = new Set(items.map((i) => i.id));
  const own = items.flatMap((i) => (i.names ? [i.names.ms, i.names.en] : i.name ? [i.name] : [])).map((n) => ` ${n.toLowerCase()} `);
  return lineIds(recipe).map((ids, n) => {
    if (ids.length && ids.every((id) => id === WATER)) return 'water';
    if (ids.length && ids.every((id) => id === WATER || listed.has(id))) return 'have';
    if (!ids.length && listed.has(ownLineId(recipe, n))) return 'have';
    const text = [recipe.ingredients.ms[n], recipe.ingredients.en[n]].map((l) => ` ${l.toLowerCase().replace(/[^\p{L}\p{N}'-]+/gu, ' ')} `);
    return own.some((name) => text.some((l) => l.includes(name))) ? 'have' : 'missing';
  });
}

export interface Match {
  have: number;
  total: number;
  /** Positions of the missing ingredient lines. */
  missing: number[];
}

/** Counts ingredient lines. It checks that an ingredient is at home, not that there is enough of it. */
export function matchRecipe(recipe: Recipe, items: PantryItem[]): Match {
  const statuses = lineStatuses(recipe, items);
  const missing = statuses.flatMap((s, i) => (s === 'missing' ? [i] : []));
  const total = statuses.filter((s) => s !== 'water').length;
  return { have: total - missing.length, total, missing };
}

const UNIT_WORDS = /^(sudu (besar|teh)|tbsp|tsp|cawan|cups?|kg|g|ml|cm|liter|litres?|segenggam|genggam|handfuls?|secubit|cubit|(large )?pinch|helai|keping|biji|batang|tangkai|ulas|ekor|tin|cans?|sheets?|slices?|sprigs?|pieces?|cloves?) /i;

/** "2 cups wheat flour, sifted" gives "wheat flour": the listed name if there is one, otherwise the line without its amount. */
export function shortLine(recipe: Recipe, n: number, lang: Language): string {
  const known = lineIds(recipe)[n].filter((id) => id !== WATER).map((id) => getIngredient(id)?.name[lang].toLowerCase());
  if (known.length) return known.join(' + ');
  return recipe.ingredients[lang][n].split(',')[0].replace(/\(.*?\)/g, '').replace(/^[\d/ .]+/, '').replace(UNIT_WORDS, '').trim();
}

/** Id of a recipe line that is not on the ingredient list. */
const ownLineId = (recipe: Recipe, n: number) => `own:${nameKey(shortLine(recipe, n, 'en'))}`;

/** The ingredients that are not at home, each one once, ready for the pantry or the shopping list. */
export function missingItems(recipe: Recipe, match: Match, items: PantryItem[]): Named[] {
  const there = new Set(items.map((i) => i.id));
  const found = new Map<string, Named>();
  for (const n of match.missing) {
    const ids = lineIds(recipe)[n].filter((id) => id !== WATER);
    if (ids.length) ids.filter((id) => !there.has(id)).forEach((id) => found.set(id, { id }));
    else {
      const upper = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
      const id = ownLineId(recipe, n);
      found.set(id, { id, names: { ms: upper(shortLine(recipe, n, 'ms')), en: upper(shortLine(recipe, n, 'en')) } });
    }
  }
  return [...found.values()];
}
