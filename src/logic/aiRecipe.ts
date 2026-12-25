import type { Course, StoredRecipe } from '../data/types';
import { apiUrl, ServerNotConfiguredError } from '../native/api';
import { fill, Language, TRANSLATIONS } from '../utils/translations';
import { plain } from './filters';

export interface AiRecipe {
  title: string;
  cooking_time: string;
  difficulty: string;
  ingredients: string[];
  steps: string[];
  /** Id of the dish in the app that looks most like this one. */
  similarDish?: string | null;
}

/** Marks saved recipes that were made by AI. Kept as it is, because recipes already saved have it. */
export const AI_CATEGORY = 'Bujang AI';
export const TIME_CHOICES = [0, 15, 30, 60] as const;

/** The server reads this many letters. */
const MAX_TEXT = 500;

/** An error whose message is already in the user's language. */
export class ShownError extends Error {}

/**
 * Servings and time are written in front of the ingredients, so they also reach a server that only knows
 * the ingredient text. Ingredients that do not fit are left out whole, and `left` says how many.
 */
export function requestText(names: string[], servings: number, minutes: number, lang: Language, course?: Course): { text: string; left: number } {
  const t = TRANSLATIONS[lang];
  const wish = [course ? t.promptCourse[course] : '', fill(t.promptServings, { count: servings }), minutes ? fill(t.promptTime, { count: minutes }) : ''].filter(Boolean).join(' ');
  let text = `${wish} ${t.promptIngredients}`;
  let used = 0;
  for (const name of names) {
    const next = `${text}${used ? ',' : ''} ${name}`;
    if (next.length > MAX_TEXT) break;
    text = next;
    used++;
  }
  return { text, left: names.length - used };
}

/** Rejects with an AbortError when `cancel` is used, otherwise with a ShownError. */
export async function generateRecipe(ingredientsText: string, countryName: string, lang: Language, cancel: AbortSignal): Promise<AiRecipe> {
  const t = TRANSLATIONS[lang];
  const limit = AbortSignal.timeout(90_000);
  const stop = new AbortController();
  const end = () => stop.abort();
  cancel.addEventListener('abort', end);
  limit.addEventListener('abort', end);
  try {
    const res = await fetch(apiUrl('/api/generate-recipe'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: stop.signal,
      body: JSON.stringify({ ingredientsText, countryName, lang }),
    });
    const data = await res.json().catch(() => null);
    if (stop.signal.aborted) throw new DOMException('', 'AbortError');
    if (!res.ok) throw new ShownError(data?.error || t.aiFailed);
    if (!data?.title || !Array.isArray(data.ingredients) || !Array.isArray(data.steps)) throw new ShownError(t.aiFailed);
    return data;
  } catch (error: any) {
    if (cancel.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (error instanceof ShownError) throw error;
    console.error('AI recipe failed:', error);
    if (error instanceof ServerNotConfiguredError) throw new ShownError(t.aiServerMissing);
    if (!navigator.onLine) throw new ShownError(t.aiOffline);
    throw new ShownError(limit.aborted ? t.aiTimeout : t.aiFailed);
  } finally {
    cancel.removeEventListener('abort', end);
    limit.removeEventListener('abort', end);
  }
}

const words = (s: string) => ` ${plain(s).replace(/\(.*?\)/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

/**
 * The dish whose photo is shown as a serving suggestion for an AI recipe. `photo` is the one the AI chose.
 * For older AI recipes: a dish whose whole name is in the title ("Nasi Goreng Kampung dengan Telur"), and otherwise
 * the dish that shares the most words with it. One shared word is enough only when few dishes have that word.
 */
export function similarDish(title: string, recipes: StoredRecipe[], photo?: string): StoredRecipe | undefined {
  const chosen = photo && recipes.find((r) => r.image?.src === photo);
  if (chosen) return chosen;
  const full = words(title);
  const exact = wholeName(full, recipes);
  if (exact) return exact;
  const own = full.trim().split(' ').filter((w) => w.length > 2 && !SMALL.has(w));
  const names = recipes.filter((r) => r.image).map((r) => ({ r, name: words(`${r.name.ms} ${r.name.en}`) }));
  const worth = new Map(own.map((w) => [w, 1 / Math.max(1, names.filter((x) => x.name.includes(` ${w} `)).length)]));
  const best = names.map((x) => { const same = own.filter((w) => x.name.includes(` ${w} `)); return { r: x.r, n: same.length, score: same.reduce((sum, w) => sum + worth.get(w)!, 0) }; })
    .sort((a, b) => b.n - a.n || b.score - a.score)[0];
  return best && (best.n > 1 || best.score > 0.12) ? best.r : undefined;
}

/** Words that say nothing about how a dish looks. */
const SMALL = new Set('dan dengan ala gaya khas untuk mudah ringkas sedap the and with style easy simple quick homemade'.split(' '));

function wholeName(full: string, recipes: StoredRecipe[]): StoredRecipe | undefined {
  return recipes
    .filter((r) => r.image && [r.name.ms, r.name.en].some((n) => { const w = words(n); return w === full || (w.trim().includes(' ') && full.includes(w)); }))
    .sort((a, b) => b.name.ms.length - a.name.ms.length)[0];
}
