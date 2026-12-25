import { createContext, useContext } from 'react';
import type { Category, StoredRecipe } from './data/types';
import type { SavedRecipe, SavedRecipeInput } from './firebase';
import type { Filters } from './logic/filters';
import type { IngredientGroup } from './logic/ingredients';
import type { Match, Named, Pantry } from './logic/pantry';
import type { Shopping } from './logic/shopping';
import type { Viral } from './logic/viral';
import type { Language, Translation } from './utils/translations';

export type Tab = 'home' | 'explore' | 'ai' | 'pantry' | 'saved';

/** What the lower part of Explore shows: popular dishes, the list of countries, or one kind of dish. */
export type ExploreType = 'popular' | 'country' | Category;

/** Where the Add ingredients page puts what was ticked. */
export type AddTo = 'pantry' | 'ai' | 'shop';

/** What the pantry page shows. Kept here because the dashboard can change it. */
export interface PantryUi {
  /** The full list, to edit and remove. Otherwise only small buttons. */
  manage: boolean;
  group: IngredientGroup | 'all' | 'low' | 'own';
  /** Country of the recipe suggestions, or "all". */
  place: string;
}

/** An AI recipe that is not saved yet. It stays until the app is closed. */
export interface Draft extends SavedRecipe {
  servings: number;
  lang: Language;
}

/** A page opened on top of a tab. Each tab keeps its own pile of open pages. */
export type Screen =
  | { kind: 'cuisine'; country: string }
  | { kind: 'viral' }
  | { kind: 'search'; filters?: Partial<Filters> }
  | { kind: 'recipe'; id: string }
  | { kind: 'cook'; id: string; servings: number }
  | { kind: 'done'; id: string }
  | { kind: 'add'; to: AddTo }
  | { kind: 'ai'; country?: string }
  | { kind: 'settings'; open?: 'credits' }
  | { kind: 'downloads' };

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ToastAction { label: string; run: () => void }

export interface AppState {
  lang: Language;
  setLang: (lang: Language) => void;
  t: Translation;
  user: UserProfile;
  isGuest: boolean;
  logout: () => void;

  recipes: StoredRecipe[];
  byId: Map<string, StoredRecipe>;
  byCountry: Map<string, StoredRecipe[]>;
  viral: Viral;
  reloadRecipes: () => Promise<void>;

  saved: SavedRecipe[];
  savedState: 'loading' | 'ready' | 'error';
  savedOffline: boolean;
  savedIds: Set<string>;
  reloadSaved: () => Promise<void>;
  saveRecipe: (recipe: StoredRecipe) => Promise<void>;
  saveText: (input: SavedRecipeInput, id: string) => Promise<void>;
  /** Shares the link of a recipe in the app. An AI recipe has no page on the website, so its text is shared. */
  shareRecipe: (id: string) => void;
  drafts: Map<string, Draft>;
  addDraft: (draft: Draft) => void;
  /** Removes a saved recipe. The message offers to undo it. */
  unsave: (id: string) => Promise<void>;

  pantry: Pantry;
  pantryUi: PantryUi;
  setPantryUi: (part: Partial<PantryUi>) => void;
  shopping: Shopping;
  /** Ingredients chosen for the next AI recipe. */
  aiItems: Named[];
  setAiItems: (change: (items: Named[]) => Named[]) => void;
  matchOf: (recipe: StoredRecipe) => Match;

  push: (screen: Screen) => void;
  /** Opens a recipe. The photo in `from` moves to its place on the recipe page. */
  openRecipe: (id: string, from?: Element | null) => void;
  /** The long-press menu of a recipe. */
  openMenu: (recipe: StoredRecipe) => void;
  openPreview: (recipe: StoredRecipe) => void;
  openDashboard: () => void;
  openCart: () => void;
  /** Swaps the top page, so "back" skips the one that is finished. */
  replace: (screen: Screen) => void;
  pop: () => void;
  goTab: (tab: Tab) => void;
  /** `jump` goes up when another page asks to see the countries, so Explore scrolls to them. */
  explore: { type: ExploreType; jump: number };
  setExploreType: (type: ExploreType) => void;
  /** Opens Explore at its list of countries. */
  showCountries: () => void;
  /** Closes the open pages of this tab and shows Home. */
  goHome: () => void;

  showToast: (message: string, type?: 'success' | 'error', action?: ToastAction) => void;
}

export const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const app = useContext(AppContext);
  if (!app) throw new Error('useApp is used outside the app.');
  return app;
}
