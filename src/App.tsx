/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Archive, Bookmark, Home, RefreshCw, Search, Sparkles, WifiOff } from 'lucide-react';
import { AppContext, AppState, Screen, Tab, ToastAction, UserProfile } from './appContext';
import { AddIngredientsView } from './components/AddIngredientsView';
import { AiView } from './components/AiView';
import { CookingComplete, CookingMode } from './components/CookingMode';
import { CuisineView } from './components/CuisineView';
import { DownloadsView } from './components/DownloadsView';
import { ExploreView } from './components/ExploreView';
import { HomeView } from './components/HomeView';
import { LoginView } from './components/LoginView';
import { MyPantryView } from './components/MyPantryView';
import { RecipeDetail } from './components/RecipeDetail';
import { SavedView } from './components/SavedView';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { AppName, btnPrimary, Empty, Leaf } from './components/ui';
import { getCountry } from './data/countries';
import { getAllRecipes, seedBuiltInRecipes } from './data/db';
import type { StoredRecipe } from './data/types';
import {
  deleteUserRecipe,
  fetchUserSavedRecipes,
  SavedRecipe,
  SavedRecipeInput,
  saveUserRecipe,
  signOutFirebase,
  subscribeToAuth,
  syncUserProfile,
} from './firebase';
import { GUEST_UID, isGuestSession, setGuestSession } from './guest';
import { Match, matchRecipe, usePantry } from './logic/pantry';
import { wakeServer } from './native/api';
import { useAndroidBack } from './native/backButton';
import { fill, Language, TRANSLATIONS } from './utils/translations';

interface Toast { message: string; type: 'success' | 'error'; action?: ToastAction }

const GUEST: UserProfile = { id: GUEST_UID, name: '', email: '' };
const TABS: Tab[] = ['home', 'explore', 'ai', 'pantry', 'saved'];
type Stacks = Record<Tab, Screen[]>;
const NO_SCREENS: Stacks = { home: [], explore: [], ai: [], pantry: [], saved: [] };

function Splash({ lang }: { lang: Language }) {
  return (
    <div className="h-app bg-brand flex flex-col items-center justify-center gap-4 text-white">
      <Leaf className="w-16 h-16" />
      <p className="text-4xl font-extrabold tracking-wide"><AppName onGreen /></p>
      <p className="text-sm" role="status">{TRANSLATIONS[lang].loadingApp}</p>
    </div>
  );
}

/** Malaysia first, then popular cuisines, then the rest by name. */
function inOrder(recipes: StoredRecipe[]): StoredRecipe[] {
  const rank = (r: StoredRecipe) => getCountry(r.country)?.rank ?? 100;
  return [...recipes].sort((a, b) => rank(a) - rank(b) || a.country.localeCompare(b.country) || a.order - b.order);
}

/** Keeps a page alive while it is behind another one, so its scroll position, search and tabs are still there on return. */
function Layer({ active, children }: { active: boolean; children: ReactNode }) {
  const lastFocus = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const wasActive = useRef(active);
  useEffect(() => {
    if (active && !wasActive.current && lastFocus.current?.isConnected && document.activeElement === document.body) lastFocus.current.focus({ preventScroll: true });
    wasActive.current = active;
  }, [active]);
  return (
    <div ref={box} inert={!active} onFocus={(e) => { lastFocus.current = e.target; }} className={`absolute inset-0 ${active ? '' : 'invisible'}`}>
      {children}
    </div>
  );
}

function ScreenView({ screen }: { screen: Screen }) {
  switch (screen.kind) {
    case 'cuisine': return <CuisineView countryId={screen.country} />;
    case 'search': return <SearchView start={screen.filters} />;
    case 'recipe': return <RecipeDetail id={screen.id} />;
    case 'cook': return <CookingMode id={screen.id} servings={screen.servings} />;
    case 'done': return <CookingComplete id={screen.id} />;
    case 'add': return <AddIngredientsView />;
    case 'ai': return <AiView country={screen.country} />;
    case 'settings': return <SettingsView />;
    case 'downloads': return <DownloadsView />;
  }
}

const ROOTS: Record<Tab, () => ReactNode> = { home: () => <HomeView />, explore: () => <ExploreView />, ai: () => <AiView main />, pantry: () => <MyPantryView />, saved: () => <SavedView /> };

export default function App() {
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms'));
  const [tab, setTab] = useState<Tab>('home');
  /** Tabs are drawn the first time they are opened. */
  const [opened, setOpened] = useState<Set<Tab>>(new Set(['home']));
  const [stacks, setStacks] = useState<Stacks>(NO_SCREENS);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [recipes, setRecipes] = useState<StoredRecipe[]>([]);
  const [recipeState, setRecipeState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saved, setSaved] = useState<SavedRecipe[]>([]);
  const [savedState, setSavedState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [savedOffline, setSavedOffline] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastBox = useRef<HTMLDivElement>(null);
  const toastTimer = useRef(0);

  const t = TRANSLATIONS[lang];
  const isGuest = user?.id === GUEST_UID;

  // ------------------------------------------------------------ navigation
  const change = useCallback((edit: (stack: Screen[]) => Screen[]) => setStacks((all) => ({ ...all, [tab]: edit(all[tab]) })), [tab]);
  const push = useCallback((screen: Screen) => change((s) => [...s, screen]), [change]);
  const replace = useCallback((screen: Screen) => change((s) => [...s.slice(0, -1), screen]), [change]);
  const pop = useCallback(() => change((s) => s.slice(0, -1)), [change]);
  const goTab = useCallback((next: Tab) => {
    setOpened((o) => new Set(o).add(next));
    setTab(next);
  }, []);
  const goHome = () => {
    setStacks((all) => ({ ...all, [tab]: [], home: [] }));
    goTab('home');
  };
  const mainBox = useRef<HTMLElement>(null);
  /** Tapping the tab you are on scrolls up. If the page is already at the top, it goes back to the tab's first page. */
  const pressTab = (next: Tab) => {
    if (next !== tab) return goTab(next);
    const page = [...(mainBox.current?.querySelectorAll<HTMLElement>('[data-scroll]') ?? [])].find((p) => !p.closest('[inert]'));
    if (page && page.scrollTop > 4) {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      page.scrollTop = Math.min(page.scrollTop, 800); // From far down, only the last part is animated.
      page.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    } else {
      setStacks((all) => ({ ...all, [next]: [] }));
    }
  };
  const depth = stacks[tab].length;
  useAndroidBack(!!user && (depth > 0 || tab !== 'home'), () => (depth ? pop() : goTab('home')));

  const showToast = useCallback((message: string, type: Toast['type'] = 'success', action?: ToastAction) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, type, action });
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  // As a popover the message is also visible above an open dialog.
  useEffect(() => {
    if (!toast || !toastBox.current?.showPopover) return;
    if (toastBox.current.matches(':popover-open')) toastBox.current.hidePopover();
    toastBox.current.showPopover();
  }, [toast]);

  useEffect(() => {
    localStorage.setItem('pantry_lang', lang);
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].appTitle;
    setToast(null); // It is still in the other language.
  }, [lang]);

  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);

  // --------------------------------------------------------------- recipes
  const reloadRecipes = useCallback(async () => setRecipes(inOrder(await getAllRecipes())), []);
  const startRecipes = useCallback(async () => {
    setRecipeState('loading');
    try {
      await seedBuiltInRecipes();
      await reloadRecipes();
      setRecipeState('ready');
    } catch (error) {
      console.error('Recipes could not be loaded:', error);
      setRecipeState('error');
    }
  }, [reloadRecipes]);

  useEffect(() => {
    wakeServer();
    void startRecipes();
    return subscribeToAuth((account) => {
      if (account) {
        setGuestSession(false);
        setUser({
          id: account.uid,
          name: account.displayName || account.email?.split('@')[0] || 'Google',
          email: account.email || '',
          avatar: account.photoURL || undefined,
        });
        void syncUserProfile(account).catch((e) => console.error('Profile not synced:', e));
      } else {
        setUser(isGuestSession() ? GUEST : null);
      }
      setAuthReady(true);
    });
  }, []);

  // ----------------------------------------------------------------- saved
  const userId = user?.id;
  const readSaved = useCallback(async () => {
    if (!userId) return setSaved([]);
    const list = await fetchUserSavedRecipes(userId);
    setSaved(list.items);
    setSavedOffline(list.offline);
    setSavedState('ready');
  }, [userId]);
  const reloadSaved = useCallback(async () => {
    setSavedState('loading');
    try {
      await readSaved();
    } catch (error) {
      console.error('Saved recipes could not be loaded:', error);
      setSavedState('error');
    }
  }, [readSaved]);
  useEffect(() => { void reloadSaved(); }, [reloadSaved]);

  const savedIds = useMemo(() => new Set(saved.map((s) => s.id)), [saved]);
  const byId = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);

  const store = async (input: SavedRecipeInput, id?: string, quiet = false) => {
    if (!userId) return showToast(t.signInFirst, 'error');
    try {
      await saveUserRecipe(userId, input, id);
      await readSaved();
      if (!quiet) showToast(fill(t.savedToast, { title: input.title }), 'success', { label: t.viewSaved, run: () => { setStacks((all) => ({ ...all, saved: [] })); goTab('saved'); } });
    } catch (error) {
      console.error('Recipe not saved:', error);
      showToast(t.saveFailed, 'error');
    }
  };

  const saveRecipe = async (r: StoredRecipe) => {
    if (savedIds.has(r.id)) return;
    await store({
      title: r.name[lang],
      description: r.about[lang],
      cuisineType: r.cuisine,
      country: getCountry(r.country)?.name[lang],
      category: t.category[r.category],
      difficulty: t.difficulty[r.difficulty],
      image: r.image?.src,
      ingredients: r.ingredients[lang],
      instructions: r.steps[lang],
    }, r.id);
  };

  const unsave = async (id: string) => {
    const old = saved.find((s) => s.id === id);
    if (!userId || !old) return;
    try {
      await deleteUserRecipe(userId, id);
      await readSaved();
      const { id: _, ...input } = old;
      showToast(t.deletedToast, 'success', { label: t.undo, run: () => void store(input, id, true) });
    } catch (error) {
      console.error('Recipe not removed:', error);
      showToast(t.deleteFailed, 'error');
    }
  };

  // ---------------------------------------------------------------- pantry
  const pantryError = useCallback(() => showToast(TRANSLATIONS[localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms'].pantryFailed, 'error'), [showToast]);
  const pantry = usePantry(pantryError);
  const matchOf = useMemo(() => {
    const known = new Map<StoredRecipe, Match>();
    return (r: StoredRecipe) => {
      let match = known.get(r);
      if (!match) known.set(r, (match = matchRecipe(r, pantry.items)));
      return match;
    };
  }, [pantry.items]);

  const logout = async () => {
    setGuestSession(false);
    await signOutFirebase();
    setUser(null);
    setStacks(NO_SCREENS);
    setTab('home');
    setOpened(new Set(['home']));
    showToast(t.loggedOut);
  };

  const toastView = (
    <div ref={toastBox} popover="manual" role="status" className={`fixed inset-auto bottom-24 left-1/2 -translate-x-1/2 m-0 w-max max-w-[calc(100%-2rem)] pl-4 pr-2 py-1 min-h-12 rounded-xl shadow-lg items-center gap-3 text-white text-sm border-0 ${toast ? 'flex' : 'hidden'} ${toast?.type === 'error' ? 'bg-danger' : 'bg-ink'}`}>
      <span className="py-2 pr-2">{toast?.message}</span>
      {toast?.action && (
        <button type="button" onClick={() => { toast.action!.run(); setToast(null); }} className="font-semibold text-sage min-h-12 px-3 shrink-0">{toast.action.label}</button>
      )}
    </div>
  );

  if (!authReady || recipeState === 'loading') return <Splash lang={lang} />;

  if (!user) {
    return (
      <>
        <LoginView lang={lang} setLang={setLang} onGuest={() => { setGuestSession(true); setUser(GUEST); }} />
        {toastView}
      </>
    );
  }

  if (recipeState === 'error') {
    return (
      <div className="h-app flex items-center justify-center" role="alert">
        <Empty Icon={RefreshCw} title={t.recipesFailed}><button type="button" onClick={startRecipes} className={btnPrimary}>{t.retry}</button></Empty>
      </div>
    );
  }

  const app: AppState = {
    lang, setLang, t, user, isGuest, logout,
    recipes, byId, reloadRecipes,
    saved, savedState, savedOffline, savedIds, reloadSaved, saveRecipe, saveText: (input) => store(input), unsave,
    pantry, matchOf,
    push, replace, pop, goTab, goHome, showToast,
  };

  const nav = [
    { id: 'home', Icon: Home, label: t.tabHome },
    { id: 'explore', Icon: Search, label: t.tabExplore },
    { id: 'ai', Icon: Sparkles, label: t.tabAi },
    { id: 'pantry', Icon: Archive, label: t.tabPantry },
    { id: 'saved', Icon: Bookmark, label: t.tabSaved },
  ] as const;
  const top = stacks[tab][depth - 1]?.kind;

  return (
    <AppContext.Provider value={app}>
      <div className="h-app flex flex-col overflow-hidden bg-white text-ink">
        {!online && <p role="status" className="shrink-0 bg-sage text-brand-dark text-sm px-4 py-2 flex items-center justify-center gap-2"><WifiOff className="w-4 h-4 shrink-0" aria-hidden /> {t.offlineNow}</p>}
        <main ref={mainBox} className="flex-1 min-h-0 relative">
          {TABS.filter((id) => opened.has(id)).map((id) => (
            <Layer key={id} active={id === tab}>
              <Layer active={id === tab && !stacks[id].length}>{ROOTS[id]()}</Layer>
              {stacks[id].map((screen, i) => <Layer key={`${i}-${screen.kind}`} active={id === tab && i === stacks[id].length - 1}><ScreenView screen={screen} /></Layer>)}
            </Layer>
          ))}
        </main>

        {top !== 'cook' && (
          <nav aria-label={t.mainMenu} className="shrink-0 border-t border-line bg-white">
            <div className="max-w-2xl mx-auto h-16 flex">
              {nav.map(({ id, Icon, label }) => (
                <button key={id} type="button" onClick={() => pressTab(id)} aria-current={tab === id ? 'page' : undefined}
                  className={`${id === 'ai' ? 'flex-[1.45]' : 'flex-1'} min-w-0 flex flex-col items-center justify-center gap-1 text-xs ${tab === id ? 'text-brand font-semibold' : 'text-muted font-medium'}`}>
                  <Icon className={`w-6 h-6 ${tab === id ? 'fill-sage' : ''}`} aria-hidden />
                  <span className="truncate max-w-full px-0.5">{label}</span>
                </button>
              ))}
            </div>
          </nav>
        )}
      </div>
      {toastView}
    </AppContext.Provider>
  );
}
