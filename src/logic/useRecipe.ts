import { useRef } from 'react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import type { SavedRecipe } from '../firebase';
import { scaleIngredient } from './scale';

export interface RecipeText {
  id: string;
  title: string;
  about: string;
  ingredients: string[];
  steps: string[];
  photo?: string;
  /** Set for recipes in the app. Not set for AI recipes and old saves, which exist in one language only. */
  app?: StoredRecipe;
  plain?: SavedRecipe;
}

/** One recipe in the current language, with ingredient amounts for the chosen number of servings. */
export function useRecipe(id: string, servings?: number): RecipeText | null {
  const { byId, saved, drafts, lang } = useApp();
  // A recipe that is removed from the saved list while it is open stays readable until the page is closed.
  const last = useRef<SavedRecipe | undefined>(undefined);
  const app = byId.get(id);
  const plain = app ? undefined : saved.find((s) => s.id === id) ?? drafts.get(id) ?? last.current;
  last.current = plain;
  if (app) {
    const factor = servings ? servings / app.servings : 1;
    return { id, app, title: app.name[lang], about: app.about[lang], steps: app.steps[lang], ingredients: app.ingredients[lang].map((l) => scaleIngredient(l, factor, lang)), photo: app.image?.src };
  }
  if (!plain) return null;
  return { id, plain, title: plain.title, about: plain.description ?? '', ingredients: plain.ingredients ?? [], steps: plain.instructions ?? [] };
}

export const countryNameOf = (r: StoredRecipe, lang: 'ms' | 'en') => getCountry(r.country)?.name[lang] ?? '';
