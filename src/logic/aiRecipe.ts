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
 * A dish in the app with a checked photo whose whole name is in the AI title ("Nasi Goreng Kampung dengan Telur").
 * One-word names are too general, so they must be the full title. No match means no photo.
 */
export function similarDish(title: string, recipes: StoredRecipe[]): StoredRecipe | undefined {
  const full = words(title);
  return recipes
    .filter((r) => r.image && [r.name.ms, r.name.en].some((n) => { const w = words(n); return w === full || (w.trim().includes(' ') && full.includes(w)); }))
    .sort((a, b) => b.name.ms.length - a.name.ms.length)[0];
}
