import type { Category, Course, StoredRecipe } from '../data/types';
import pairs from '../data/pairings.json';

const DEFAULT: Partial<Record<Category, Course>> = { vegetable: 'side', dessert: 'dessert', drink: 'drink', snack: 'snack', soup: 'soup', sauce: 'sauce' };

/** Recipes from older downloads have no type of food, so it is taken from their category. */
export const courseOf = (r: StoredRecipe): Course => r.course ?? DEFAULT[r.category] ?? 'main';
export const isPopular = (r: StoredRecipe) => !!r.tags?.includes('popular');

/** What goes on the table next to each type of dish, in this order. */
const TABLE: Record<Course, Course[]> = {
  main: ['side', 'soup', 'drink', 'dessert'], side: ['main', 'drink', 'dessert'], soup: ['main', 'side', 'drink'],
  snack: ['drink', 'dessert'], dessert: ['drink', 'snack'], drink: ['snack', 'dessert'], sauce: ['main', 'side'],
};
const MOST = 5;

/** Dishes for a complete meal: first the pairs chosen by hand, then well-known dishes of the same country. */
export function completeMeal(recipe: StoredRecipe, byId: Map<string, StoredRecipe>, sameCountry: StoredRecipe[]): StoredRecipe[] {
  const chosen = ((pairs as Record<string, string[]>)[recipe.id] ?? []).map((id) => byId.get(id)).filter((r) => !!r);
  const meal = [...chosen];
  // The same recipe always gives the same meal, but different recipes do not all get the first dish of the list.
  const turn = [...recipe.id].reduce((n, c) => n + c.charCodeAt(0), 0);
  for (const course of TABLE[courseOf(recipe)]) {
    if (meal.length >= MOST || meal.some((r) => courseOf(r) === course)) continue;
    const fits = sameCountry.filter((r) => r.id !== recipe.id && r.image && courseOf(r) === course);
    const known = fits.filter(isPopular);
    const list = known.length ? known : fits;
    if (list.length) meal.push(list[turn % list.length]);
  }
  return meal.slice(0, MOST);
}
