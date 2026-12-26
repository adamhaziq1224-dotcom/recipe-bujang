/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { AppContext, AppState, Draft, ExploreType, PantryUi, Screen, Tab, UserProfile } from './appContext';
import { AddIngredientsView } from './components/AddIngredientsView';
import { AiView } from './components/AiView';
import { CartSheet } from './components/CartSheet';
import { CookingComplete, CookingMode } from './components/CookingMode';
import { CuisineView } from './components/CuisineView';
import { Dashboard } from './components/Dashboard';
import { Dock, TABS } from './components/Dock';
import { DownloadsView } from './components/DownloadsView';
import { ExploreView } from './components/ExploreView';
import { HomeView } from './components/HomeView';
import { LoginView } from './components/LoginView';
import { MyPantryView } from './components/MyPantryView';
import { Opening } from './components/Opening';
import { RecipeDetail } from './components/RecipeDetail';
import { RecipeMenu, RecipePreview } from './components/RecipeSheets';
import { SavedView } from './components/SavedView';
import { SearchView } from './components/SearchView';
import { SettingsView } from './components/SettingsView';
import { Toast, ToastView } from './components/ToastView';
import { ViralView } from './components/ViralView';
import { btnPrimary, Empty } from './components/ui';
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
import { useStable } from './logic/gestures';
import { animate, calm, photoArrives, photoLeaves } from './logic/motion';
import { Match, matchRecipe, Named, usePantry } from './logic/pantry';
import { useShopping } from './logic/shopping';
import { useViral } from './logic/viral';
import { wakeServer } from './native/api';
import { useAndroidBack } from './native/backButton';
import { haptic } from './native/haptics';
import { openedLink, recipeLink, share } from './native/share';
import { fill, Language, TRANSLATIONS } from './utils/translations';

const GUEST: UserProfile = { id: GUEST_UID, name: '', email: '' };
type Stacks = Record<Tab, Screen[]>;
const NO_SCREENS: Stacks = { home: [], explore: [], ai: [], pantry: [], saved: [] };

/** Malaysia first, then popular cuisines, then the rest by name. */
function inOrder(recipes: StoredRecipe[]): StoredRecipe[] {
  const rank = (r: StoredRecipe) => getCountry(r.country)?.rank ?? 100;
  return [...recipes].sort((a, b) => rank(a) - rank(b) || a.country.localeCompare(b.country) || a.order - b.order);
}

/** What the last page change was. It decides how the new page moves in. */
let move: 'tab-left' | 'tab-right' | 'forward' | 'back' | null = null;

/**
 * Keeps a page alive while it is behind another one, so its scroll position, search and tabs are still there on return.
 * `level` says which changes move this layer: a tab slides sideways, a page inside a tab rises.
 */
function Layer({ active, level, still, children }: { active: boolean; level: 'tab' | 'page'; still?: boolean; children: ReactNode }) {
  const lastFocus = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const wasActive = useRef(false);
  useLayoutEffect(() => {
    if (active && !wasActive.current) {
      if (level === 'tab' && move?.startsWith('tab')) void animate(box.current, [{ opacity: 0, transform: `translateX(${move === 'tab-left' ? -28 : 28}px)` }, { opacity: 1, transform: 'none' }], 300);
      if (level === 'page' && move === 'forward') void animate(box.current, [{ opacity: 0, ...(still ? {} : { transform: 'translateY(26px)' }) }, { opacity: 1, transform: 'none' }], 320);
      if (level === 'page' && move === 'back') void animate(box.current, [{ opacity: 0.4 }, { opacity: 1 }], 260);
      if (lastFocus.current?.isConnected && document.activeElement === document.body) lastFocus.current.focus({ preventScroll: true });
    }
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
    case 'viral': return <ViralView />;
    case 'search': return <SearchView start={screen.filters} />;
    case 'recipe': return <RecipeDetail id={screen.id} />;
    case 'cook': return <CookingMode id={screen.id} servings={screen.servings} />;
    case 'done': return <CookingComplete id={screen.id} />;
    case 'add': return <AddIngredientsView to={screen.to} />;
    case 'ai': return <AiView country={screen.country} />;
    case 'settings': return <SettingsView start={screen.open} />;
    case 'downloads': return <DownloadsView />;
  }
}

const ROOTS: Record<Tab, () => ReactNode> = { home: () => <HomeView />, explore: () => <ExploreView />, ai: () => <AiView main />, pantry: () => <MyPantryView />, saved: () => <SavedView /> };

/** The app under its opening screen. */
export default function App() {
  const [ready, setReady] = useState(false);
  const [opening, setOpening] = useState(true);
  const onReady = useCallback((now: boolean) => { setReady(now); if (!now) setOpening(true); }, []);
  return (
    <>
      <div inert={opening}><Main onReady={onReady} /></div>
      {opening && <Opening ready={ready} onDone={() => setOpening(false)} />}
    </>
  );
}

function Main({ onReady }: { onReady: (ready: boolean) => void }) {
  const [lang, setLang] = useState<Language>(() => ((localStorage.getItem('pantry_lang') ?? openedLink?.lang) === 'en' ? 'en' : 'ms'));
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
  const toastTimer = useRef(0);
  const [drafts, setDrafts] = useState<Map<string, Draft>>(new Map());
  const [aiItems, setAiItems] = useState<Named[]>([]);
  const [pantryUi, setUi] = useState<PantryUi>({ manage: false, group: 'all', place: 'MY' });
  const [explore, setExplore] = useState<AppState['explore']>({ type: 'popular', jump: 0 });
  const setExploreType = useCallback((type: ExploreType) => setExplore((now) => ({ ...now, type })), []);
  /** The window that is open on top of the page. */
  const [sheet, setSheet] = useState<{ kind: 'dashboard' | 'cart' } | { kind: 'menu' | 'preview'; recipe: StoredRecipe } | null>(null);

  const t = TRANSLATIONS[lang];
  const isGuest = user?.id === GUEST_UID;
  const ready = authReady && recipeState !== 'loading';
  useEffect(() => onReady(ready), [ready]);

  // ------------------------------------------------------------ navigation
  const mainBox = useRef<HTMLElement>(null);
  const activePage = () => [...(mainBox.current?.querySelectorAll<HTMLElement>('[data-scroll]') ?? [])].find((p) => !p.closest('[inert]'));
  const change = useStable((edit: (stack: Screen[]) => Screen[]) => setStacks((all) => ({ ...all, [tab]: edit(all[tab]) })));
  const push = useStable((screen: Screen) => { move = 'forward'; change((s) => [...s, screen]); });
  const replace = useStable((screen: Screen) => { move = 'forward'; change((s) => [...s.slice(0, -1), screen]); });
  /** Recipe whose photo is on its way back to its card. */
  const returning = useRef<string | null>(null);
  const pop = useStable(() => {
    const top = stacks[tab][stacks[tab].length - 1];
    if (top?.kind === 'recipe') {
      photoLeaves(activePage()?.querySelector('[data-hero]'));
      returning.current = top.id;
    }
    move = 'back';
    change((s) => s.slice(0, -1));
  });
  useLayoutEffect(() => {
    const id = returning.current;
    returning.current = null;
    if (id) photoArrives(...[...(mainBox.current?.querySelectorAll<HTMLElement>(`[data-photo="${CSS.escape(id)}"]`) ?? [])].filter((p) => !p.closest('[inert]')));
  }, [stacks]);
  const openRecipe = useStable((id: string, from?: Element | null) => {
    haptic('tick');
    photoLeaves(from);
    push({ kind: 'recipe', id });
  });
  const goTab = useStable((next: Tab) => {
    move = TABS.indexOf(next) < TABS.indexOf(tab) ? 'tab-left' : 'tab-right';
    setOpened((o) => new Set(o).add(next));
    setTab(next);
  });
  const showCountries = useStable(() => {
    setExplore((now) => ({ type: 'country', jump: now.jump + 1 }));
    setStacks((all) => ({ ...all, explore: [] }));
    goTab('explore');
  });
  const goHome = useStable(() => {
    setStacks((all) => ({ ...all, [tab]: [], home: [] }));
    goTab('home');
  });
  /** Tapping the tab you are on scrolls up. If the page is already at the top, it goes back to the tab's first page. */
  const pressTab = (next: Tab) => {
    haptic('select');
    if (next !== tab) return goTab(next);
    const page = activePage();
    if (page && page.scrollTop > 4) {
      page.scrollTop = Math.min(page.scrollTop, 800); // From far down, only the last part is animated.
      page.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    } else {
      move = 'back';
      setStacks((all) => ({ ...all, [next]: [] }));
    }
  };
  const depth = stacks[tab].length;
  useAndroidBack(!!user && (depth > 0 || tab !== 'home'), () => (depth ? pop() : goTab('home')));

  const showToast = useCallback((message: string, type: Toast['type'] = 'success', action?: Toast['action']) => {
    window.clearTimeout(toastTimer.current);
    if (type === 'error') haptic('reject');
    setToast({ id: Date.now() + Math.random(), message, type, action });
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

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
        // Someone who opens a shared recipe sees it straight away, without choosing how to sign in.
        if (openedLink) setGuestSession(true);
        setUser(isGuestSession() || openedLink ? GUEST : null);
      }
      setAuthReady(true);
    });
  }, []);

  // ----------------------------------------------------------------- saved
  const viral = useViral(recipes, recipeState === 'ready', reloadRecipes);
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
  const byCountry = useMemo(() => {
    const map = new Map<string, StoredRecipe[]>();
    recipes.forEach((r) => { const list = map.get(r.country); if (list) list.push(r); else map.set(r.country, [r]); });
    return map;
  }, [recipes]);

  const store = useStable(async (input: SavedRecipeInput, id?: string, quiet = false) => {
    if (!userId) return showToast(t.signInFirst, 'error');
    try {
      await saveUserRecipe(userId, input, id);
      await readSaved();
      if (!quiet) showToast(fill(t.savedToast, { title: input.title }), 'success', { label: t.viewSaved, run: () => { setStacks((all) => ({ ...all, saved: [] })); goTab('saved'); } });
    } catch (error) {
      console.error('Recipe not saved:', error);
      showToast(t.saveFailed, 'error');
    }
  });
  const saveText = useStable((input: SavedRecipeInput, id: string) => store(input, id));

  const saveRecipe = useStable(async (r: StoredRecipe) => {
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
  });

  const unsave = useStable(async (id: string) => {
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
  });

  const shareRecipe = useStable((id: string) => {
    const r = byId.get(id);
    const own = saved.find((s) => s.id === id) ?? drafts.get(id);
    if (!r && !own) return;
    haptic('select');
    const title = r ? r.name[lang] : own!.title;
    const text = r
      ? `${fill(t.shareText, { title })}\n${recipeLink(id, lang)}`
      : [title, `${t.ingredientsHeading}:\n${(own!.ingredients ?? []).map((x) => `- ${x}`).join('\n')}`, `${t.stepsHeading}:\n${(own!.instructions ?? []).map((x, i) => `${i + 1}. ${x}`).join('\n')}`, 'RASA'].join('\n\n');
    share(title, text).then((how) => how === 'copied' && showToast(t.linkCopied), (error) => { console.error('Not shared:', error); showToast(t.actionFailed, 'error'); });
  });

  // The website was opened with the link of a recipe.
  const linkDone = useRef(!openedLink);
  useEffect(() => {
    if (linkDone.current || recipeState !== 'ready' || !userId) return;
    linkDone.current = true;
    history.replaceState(null, '', '/');
    if (byId.has(openedLink!.id)) setStacks((all) => ({ ...all, home: [{ kind: 'recipe', id: openedLink!.id }] }));
    else showToast(t.noRecipesFound, 'error');
  }, [recipeState, userId]);

  // ---------------------------------------------------------------- pantry
  const pantryError = useCallback(() => showToast(TRANSLATIONS[localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms'].pantryFailed, 'error'), [showToast]);
  const pantry = usePantry(pantryError);
  const shopping = useShopping(pantryError);
  const setPantryUi = useCallback((part: Partial<PantryUi>) => setUi((now) => ({ ...now, ...part })), []);
  const matchOf = useMemo(() => {
    const known = new Map<StoredRecipe, Match>();
    return (r: StoredRecipe) => {
      let match = known.get(r);
      if (!match) known.set(r, (match = matchRecipe(r, pantry.items)));
      return match;
    };
  }, [pantry.items]);

  const logout = useStable(async () => {
    setGuestSession(false);
    await signOutFirebase();
    setUser(null);
    setStacks(NO_SCREENS);
    setTab('home');
    setOpened(new Set(['home']));
    setAiItems([]);
    setDrafts(new Map());
    showToast(t.loggedOut);
  });

  const addDraft = useCallback((draft: Draft) => setDrafts((all) => new Map(all).set(draft.id, draft)), []);
  const openMenu = useCallback((recipe: StoredRecipe) => setSheet({ kind: 'menu', recipe }), []);
  const openPreview = useCallback((recipe: StoredRecipe) => setSheet({ kind: 'preview', recipe }), []);
  const openDashboard = useCallback(() => setSheet({ kind: 'dashboard' }), []);
  const openCart = useCallback(() => setSheet({ kind: 'cart' }), []);

  // Kept the same between draws, so a message or a tab change does not redraw every card.
  const app = useMemo<AppState | null>(() => user && {
    lang, setLang, t, user, isGuest, logout,
    recipes, byId, byCountry, viral, reloadRecipes,
    saved, savedState, savedOffline, savedIds, reloadSaved, saveRecipe, saveText, unsave, shareRecipe, drafts, addDraft,
    pantry, matchOf, pantryUi, setPantryUi, shopping, aiItems, setAiItems,
    push, replace, pop, goTab, explore, setExploreType, showCountries, goHome, openRecipe, openMenu, openPreview, openDashboard, openCart, showToast,
  }, [lang, user, recipes, byId, byCountry, viral, reloadRecipes, saved, savedState, savedOffline, savedIds, reloadSaved, drafts, pantry, matchOf, pantryUi, shopping, aiItems, explore]);

  const toastView = toast && <ToastView key={toast.id} toast={toast} onClose={() => setToast(null)} />;

  if (!ready) return null;

  if (!app) {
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

  const top = stacks[tab][depth - 1]?.kind;

  return (
    <AppContext.Provider value={app}>
      <div className="app-shell h-app flex flex-col overflow-hidden bg-paper text-ink">
        {!online && <p role="status" className="shrink-0 bg-sage text-brand-dark text-sm px-4 py-2 flex items-center justify-center gap-2 animate-rise"><WifiOff className="w-4 h-4 shrink-0" aria-hidden /> {t.offlineNow}</p>}
        <div className="flex-1 min-h-0 relative">
          <main ref={mainBox} className="absolute inset-0 overflow-hidden">
            {TABS.filter((id) => opened.has(id)).map((id) => (
              <Layer key={id} level="tab" active={id === tab}>
                <Layer level="page" active={id === tab && !stacks[id].length}>{ROOTS[id]()}</Layer>
                {stacks[id].map((screen, i) => <Layer key={`${i}-${screen.kind}`} level="page" still={screen.kind === 'recipe'} active={id === tab && i === stacks[id].length - 1}><ScreenView screen={screen} /></Layer>)}
              </Layer>
            ))}
          </main>
          {top !== 'cook' && top !== 'add' && <Dock tab={tab} t={t} onPress={pressTab} />}
        </div>
      </div>
      {sheet?.kind === 'dashboard' && <Dashboard onClose={() => setSheet(null)} />}
      {sheet?.kind === 'cart' && <CartSheet onClose={() => setSheet(null)} />}
      {sheet?.kind === 'menu' && <RecipeMenu recipe={sheet.recipe} onClose={() => setSheet(null)} onPreview={() => setSheet({ kind: 'preview', recipe: sheet.recipe })} />}
      {sheet?.kind === 'preview' && <RecipePreview recipe={sheet.recipe} onClose={() => setSheet(null)} />}
      {toastView}
    </AppContext.Provider>
  );
}
