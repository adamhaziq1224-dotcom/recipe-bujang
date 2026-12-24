import { deleteFavourite, getFavourites, getPreference, putFavourite, setPreference } from './data/db';

/**
 * Guest mode: lets people use the app without a Google account.
 * Firestore rules only allow verified accounts to write, so a guest's
 * recipes are kept in the local database instead.
 */
export const GUEST_UID = 'guest';

const SESSION_KEY = 'pantry_guest';
const OLD_RECIPES_KEY = 'pantry_guest_recipes';
const MAX_RECIPES = 200;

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

/** Earlier versions kept guest recipes in localStorage. Copy them once and leave the original alone. */
async function copyOldRecipes(): Promise<void> {
  if (await getPreference('guestRecipesCopied', false)) return;
  let old: any[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(OLD_RECIPES_KEY) || '[]');
    if (Array.isArray(parsed)) old = parsed.filter((r) => r?.id && r?.title);
  } catch {
    // Nothing readable to copy.
  }
  const now = Date.now();
  for (const [i, r] of old.entries()) {
    await putFavourite({ uid: GUEST_UID, id: String(r.id), savedAt: now - i, data: r });
  }
  await setPreference('guestRecipesCopied', true);
}

export async function getGuestRecipes(): Promise<Record<string, any>[]> {
  await copyOldRecipes();
  return (await getFavourites(GUEST_UID)).map((f) => ({ ...f.data, id: f.id }));
}

export async function addGuestRecipe(id: string, data: Record<string, any>): Promise<void> {
  const recipes = await getGuestRecipes();
  if (recipes.some((r) => r.id === id)) return;
  if (recipes.length >= MAX_RECIPES) throw new Error('Guest recipe limit reached.');
  await putFavourite({ uid: GUEST_UID, id, savedAt: Date.now(), data });
}

export async function removeGuestRecipe(id: string): Promise<void> {
  await copyOldRecipes();
  await deleteFavourite(GUEST_UID, id);
}
