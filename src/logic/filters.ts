import { getCountry } from '../data/countries';
import type { Allergen, Category, Course, Difficulty, StoredRecipe } from '../data/types';
import { TRANSLATIONS } from '../utils/translations';
import { courseOf } from './courses';
import type { Match } from './pantry';

export type Group = 'main' | 'breakfast' | 'snack' | 'dessert' | 'drink';
export const GROUPS: Group[] = ['main', 'breakfast', 'snack', 'dessert', 'drink'];
export const groupOf = (c: Category): Group => (c === 'breakfast' || c === 'snack' || c === 'dessert' || c === 'drink' ? c : 'main');

export const TIMES = [15, 30, 60, 120] as const;
export type PantryLevel = 'all' | 'near';
export type Sort = 'standard' | 'time' | 'name' | 'difficulty' | 'pantry';

export interface Filters {
  country?: string;
  cuisine?: string;
  category?: Category;
  course?: Course;
  maxMinutes?: number;
  difficulty?: Difficulty;
  /** Recipes that contain any of these are hidden. */
  without: Allergen[];
  /** "all": every ingredient is at home. "near": at most 3 are missing. */
  pantry?: PantryLevel;
  sort: Sort;
}
export const NO_FILTERS: Filters = { without: [], sort: 'standard' };

/** Everything except the sort order. */
export const countFilters = (f: Filters) =>
  [f.country, f.cuisine, f.category, f.course, f.maxMinutes, f.difficulty, f.pantry].filter(Boolean).length + f.without.length;

export const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
export const minutesOf = (r: StoredRecipe) => r.prepMin + r.cookMin;

/** Single words with a space in front, so "ayam" finds "ayam" but not "bayam". */
const asWords = (s: string) => ` ${plain(s).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;

const TEXTS = new WeakMap<StoredRecipe, { title: string; all: string }>();
function textOf(r: StoredRecipe) {
  let text = TEXTS.get(r);
  if (!text) {
    const country = getCountry(r.country);
    const title = asWords(`${r.name.ms} ${r.name.en}`);
    const labels = (['ms', 'en'] as const).flatMap((l) => [country?.name[l], TRANSLATIONS[l].cuisine[r.cuisine], TRANSLATIONS[l].category[r.category], TRANSLATIONS[l].group[groupOf(r.category)], TRANSLATIONS[l].course[courseOf(r)], ...(r.tags ?? []).map((x) => TRANSLATIONS[l].tag[x]), r.collections?.viral && TRANSLATIONS[l].viralFood]);
    TEXTS.set(r, (text = { title, all: asWords([title, ...labels, ...r.ingredients.ms, ...r.ingredients.en].join(' ')) }));
  }
  return text;
}

const LEVEL: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

/** Searches both languages, so "chicken" also finds recipes while the app is in Malay. Recipes with the word in their name come first. */
export function findRecipes(recipes: StoredRecipe[], query: string, f: Filters, matchOf: (r: StoredRecipe) => Match, lang: 'ms' | 'en'): StoredRecipe[] {
  const words = asWords(query).split(' ').filter(Boolean).map((w) => ` ${w}`);
  const found = recipes.filter((r) => {
    if (f.country && r.country !== f.country) return false;
    if (f.cuisine && r.cuisine !== f.cuisine) return false;
    if (f.category && r.category !== f.category) return false;
    if (f.course && courseOf(r) !== f.course) return false;
    if (f.maxMinutes && minutesOf(r) > f.maxMinutes) return false;
    if (f.difficulty && r.difficulty !== f.difficulty) return false;
    if (f.without.some((a) => r.contains.includes(a))) return false;
    if (words.length && !words.every((w) => textOf(r).all.includes(w))) return false;
    if (f.pantry) {
      const m = matchOf(r);
      if (!m.have || m.missing.length > (f.pantry === 'all' ? 0 : 3)) return false;
    }
    return true;
  });
  const share = (r: StoredRecipe) => { const m = matchOf(r); return m.total ? m.have / m.total : 0; };
  // Array sort keeps the order of equal items, so the standard order stays inside each group.
  switch (f.sort) {
    case 'time': return found.sort((a, b) => minutesOf(a) - minutesOf(b));
    case 'name': return found.sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
    case 'difficulty': return found.sort((a, b) => LEVEL[a.difficulty] - LEVEL[b.difficulty]);
    case 'pantry': {
      const score = new Map(found.map((r) => [r, share(r)]));
      return found.sort((a, b) => score.get(b)! - score.get(a)!);
    }
    default: {
      if (!words.length) return found;
      const inTitle = (r: StoredRecipe) => (words.every((w) => textOf(r).title.includes(w)) ? 0 : 1);
      return found.sort((a, b) => inTitle(a) - inTitle(b));
    }
  }
}

/** Recipes whose name has every typed word, in either language. The full name comes first, then names that start with it. */
export function findByName(recipes: StoredRecipe[], query: string): StoredRecipe[] {
  const q = asWords(query);
  const words = q.split(' ').filter(Boolean).map((w) => ` ${w}`);
  if (!words.length) return [];
  const names = (r: StoredRecipe) => [asWords(r.name.ms.replace(/\(.*?\)/g, '')), asWords(r.name.en.replace(/\(.*?\)/g, ''))];
  const rank = (r: StoredRecipe) => (names(r).includes(q) ? 0 : names(r).some((n) => n.startsWith(q.trimEnd())) ? 1 : 2);
  const found = recipes.filter((r) => words.every((w) => textOf(r).title.includes(w))).map((r) => ({ r, k: rank(r) }));
  return found.sort((a, b) => a.k - b.k).map((x) => x.r);
}
