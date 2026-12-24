import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getPreference, setPreference } from '../data/db';
import type { Named } from './pantry';

/** Something to buy. It is crossed out when `done`, and only goes to the pantry when the user confirms. */
export interface ShopItem extends Named { done: boolean }

const KEY = 'shoppingList';

export interface Shopping {
  items: ShopItem[];
  has: (id: string) => boolean;
  /** Returns the items that were not on the list yet. */
  add: (items: Named[]) => Named[];
  toggle: (id: string) => void;
  /** Replaces the whole list. Used to remove, clear and undo. */
  set: (items: ShopItem[]) => void;
}

/** The shopping list. Kept in the local database, on this device only. */
export function useShopping(onError: () => void): Shopping {
  const [items, setItems] = useState<ShopItem[]>([]);
  const latest = useRef(items);
  latest.current = items;
  useEffect(() => { getPreference<ShopItem[]>(KEY, []).then(setItems, onError); }, []);

  const set = useCallback((next: ShopItem[]) => {
    const before = latest.current;
    latest.current = next;
    setItems(next);
    setPreference(KEY, next).catch((error) => {
      console.error('Shopping list not saved:', error);
      latest.current = before;
      setItems(before);
      onError();
    });
  }, [onError]);

  return useMemo(() => {
    const ids = new Set(items.map((i) => i.id));
    return {
      items,
      has: (id) => ids.has(id),
      add: (incoming) => {
        const fresh = incoming.filter((i, n) => !latest.current.some((x) => x.id === i.id) && incoming.findIndex((x) => x.id === i.id) === n);
        if (fresh.length) set([...latest.current, ...fresh.map(({ id, name, names }) => ({ id, name, names, done: false }))]);
        return fresh;
      },
      toggle: (id) => set(latest.current.map((i) => (i.id === id ? { ...i, done: !i.done } : i))),
      set,
    };
  }, [items, set]);
}
