import { Capacitor, registerPlugin } from '@capacitor/core';
import type { Language } from '../utils/translations';

const plugin = registerPlugin<{ share: (o: { title: string; text: string }) => Promise<void> }>('RasaShare');

/** Opens the share menu of the phone or browser. Where there is none, the text is copied and the answer is "copied". */
export async function share(title: string, text: string): Promise<'shared' | 'copied'> {
  if (Capacitor.isNativePlatform()) {
    await plugin.share({ title, text });
    return 'shared';
  }
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (error: any) {
      if (error?.name === 'AbortError') return 'shared'; // The user closed the menu.
    }
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}

/** Address of a recipe on the website. The app itself has no address that others can open. */
export function recipeLink(id: string, lang: Language): string {
  const site = Capacitor.isNativePlatform() ? (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '') : location.origin;
  return `${site}/r/${id}${lang === 'en' ? '?l=en' : ''}`;
}

/** The recipe in the address with which the website was opened, if there is one. */
export const openedLink = (() => {
  const id = location.pathname.match(/^\/r\/([a-z]{2,3}-[a-z0-9-]+)\/?$/)?.[1];
  return id ? { id, lang: (new URLSearchParams(location.search).get('l') === 'en' ? 'en' : 'ms') as Language } : null;
})();
