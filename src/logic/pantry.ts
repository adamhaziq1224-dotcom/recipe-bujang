import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPreference, nameKey, setPreference } from '../data/db';
import type { Recipe } from '../data/types';
import type { Language } from '../utils/translations';
import { getIngredient, INGREDIENTS, readIngredientLine, Unit, WATER } from './ingredients';

/** What the user has at home. Kept in the local database, on this device only. */
export interface PantryItem {
  /** An id from the ingredient list, or "own:<name>" for something the user typed. */
  id: string;
  /** Only for the user's own items. */
  name?: string;
  /** Null when the user did not give an amount. */
  amount: number | null;
  unit: Unit;
}

const KEY = 'pantryItems';

export const pantryName = (item: PantryItem, lang: Language) => getIngredient(item.id)?.name[lang] ?? item.name ?? '';

/** "Telur", "eggs" and "Egg" all give the listed ingredient, so it cannot be added twice under different names. */
export function itemIdFor(typed: string): string {
  const key = nameKey(typed);
  const known = INGREDIENTS.find((i) => nameKey(i.name.ms) === key || i.words.some((w) => nameKey(w) === key));
  return known?.id ?? `own:${key}`;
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
        return save([...items.map((i) => changed.get(i.id) ?? i), ...[...changed.values()].filter((i) => !ids.has(i.id))]);
      },
      remove: (gone) => save(items.filter((i) => !gone.includes(i.id))),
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
  const own = items.filter((i) => i.name).map((i) => ` ${i.name!.toLowerCase()} `);
  return lineIds(recipe).map((ids, n) => {
    if (ids.length && ids.every((id) => id === WATER)) return 'water';
    if (ids.length && ids.every((id) => id === WATER || listed.has(id))) return 'have';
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
