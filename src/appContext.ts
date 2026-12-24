import { createContext, useContext } from 'react';
import type { StoredRecipe } from './data/types';
import type { SavedRecipe, SavedRecipeInput } from './firebase';
import type { Filters } from './logic/filters';
import type { Match, Pantry } from './logic/pantry';
import type { Language, Translation } from './utils/translations';

export type Tab = 'home' | 'explore' | 'ai' | 'pantry' | 'saved';

/** A page opened on top of a tab. Each tab keeps its own pile of open pages. */
export type Screen =
  | { kind: 'cuisine'; country: string }
  | { kind: 'search'; filters?: Partial<Filters> }
  | { kind: 'recipe'; id: string }
  | { kind: 'cook'; id: string; servings: number }
  | { kind: 'done'; id: string }
  | { kind: 'add' }
  | { kind: 'ai'; country?: string }
  | { kind: 'settings' }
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
  reloadRecipes: () => Promise<void>;

  saved: SavedRecipe[];
  savedState: 'loading' | 'ready' | 'error';
  savedOffline: boolean;
  savedIds: Set<string>;
  reloadSaved: () => Promise<void>;
  saveRecipe: (recipe: StoredRecipe) => Promise<void>;
  saveText: (input: SavedRecipeInput) => Promise<void>;
  /** Removes a saved recipe. The message offers to undo it. */
  unsave: (id: string) => Promise<void>;

  pantry: Pantry;
  matchOf: (recipe: StoredRecipe) => Match;

  push: (screen: Screen) => void;
  /** Swaps the top page, so "back" skips the one that is finished. */
  replace: (screen: Screen) => void;
  pop: () => void;
  goTab: (tab: Tab) => void;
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
