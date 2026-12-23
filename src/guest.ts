/**
 * Guest mode: lets people use the app without a Google account.
 * Firestore rules only allow verified accounts to write, so a guest's
 * recipes are kept in this browser's localStorage instead.
 */
export const GUEST_UID = 'guest';

const SESSION_KEY = 'pantry_guest';
const RECIPES_KEY = 'pantry_guest_recipes';
const MAX_RECIPES = 50;

type GuestRecipe = { id: string } & Record<string, any>;

export function isGuestSession(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setGuestSession(active: boolean): void {
  try {
    if (active) localStorage.setItem(SESSION_KEY, '1');
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // Storage is blocked: guest mode still works until the page is reloaded.
  }
}

/** Newest first. */
export function getGuestRecipes(): GuestRecipe[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECIPES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addGuestRecipe(id: string, data: Record<string, any>): void {
  const recipes = getGuestRecipes();
  if (recipes.some((r) => r.id === id)) return;
  if (recipes.length >= MAX_RECIPES) throw new Error('Guest recipe limit reached.');
  localStorage.setItem(RECIPES_KEY, JSON.stringify([{ ...data, id }, ...recipes]));
}

export function removeGuestRecipe(id: string): void {
  localStorage.setItem(RECIPES_KEY, JSON.stringify(getGuestRecipes().filter((r) => r.id !== id)));
}
