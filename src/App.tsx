/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChefHat, Compass, Globe, LogOut, Plus, Settings, Sparkles } from 'lucide-react';
import { CountryView, ExploreView } from './components/BrowseViews';
import { Brand, LanguageSwitch, LoginView } from './components/LoginView';
import { PantryView } from './components/PantryView';
import { SavedView } from './components/SavedView';
import { SettingsDialog } from './components/SettingsDialog';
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
import { wakeServer } from './native/api';
import { useAndroidBack } from './native/backButton';
import { fill, Language, TRANSLATIONS } from './utils/translations';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

type Tab = 'explore' | 'country' | 'pantry' | 'list';
interface Toast { message: string; type: 'success' | 'error'; action?: { label: string; run: () => void } }

const GUEST: UserProfile = { id: GUEST_UID, name: '', email: '' };

function Splash({ lang }: { lang: Language }) {
  return (
    <div className="min-h-screen bg-[#f5f5f0] flex flex-col items-center justify-center gap-4 text-[#5a5a40]">
      <div className="w-12 h-12 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white animate-pulse"><ChefHat className="w-6 h-6" aria-hidden /></div>
      <p className="text-sm font-medium" role="status">{TRANSLATIONS[lang].loadingApp}</p>
    </div>
  );
}

/** Malaysia first, then popular cuisines, then the rest by name. */
function inOrder(recipes: StoredRecipe[]): StoredRecipe[] {
  const rank = (r: StoredRecipe) => getCountry(r.country)?.rank ?? 100;
  return [...recipes].sort((a, b) => rank(a) - rank(b) || a.country.localeCompare(b.country) || a.order - b.order);
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('pantry_lang') === 'en' ? 'en' : 'ms'));
  const [tab, setTab] = useState<Tab>('explore');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [recipes, setRecipes] = useState<StoredRecipe[]>([]);
  const [recipeState, setRecipeState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [saved, setSaved] = useState<SavedRecipe[]>([]);
  const [savedState, setSavedState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [offlineCopy, setOfflineCopy] = useState(false);
  const [aiCountry, setAiCountry] = useState('MY');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastBox = useRef<HTMLDivElement>(null);
  const toastTimer = useRef(0);

  const t = TRANSLATIONS[lang];
  const isGuest = user?.id === GUEST_UID;
  useAndroidBack(!!user && tab !== 'explore', () => setTab('explore'));

  const showToast = useCallback((message: string, type: Toast['type'] = 'success', action?: Toast['action']) => {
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
  }, [lang]);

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

  const userId = user?.id;
  const loadSaved = useCallback(async () => {
    if (!userId) return setSaved([]);
    setSavedState('loading');
    try {
      const list = await fetchUserSavedRecipes(userId);
      setSaved(list.items);
      setOfflineCopy(list.offline);
      setSavedState('ready');
    } catch (error) {
      console.error('Saved recipes could not be loaded:', error);
      setSavedState('error');
    }
  }, [userId]);
  useEffect(() => { void loadSaved(); }, [loadSaved]);

  const savedIds = useMemo(() => new Set(saved.map((s) => s.id)), [saved]);

  const save = async (input: SavedRecipeInput, id?: string) => {
    if (!userId) return showToast(t.signInFirst, 'error');
    try {
      await saveUserRecipe(userId, input, id);
      await loadSaved();
      showToast(fill(t.savedToast, { title: input.title }), 'success', { label: t.viewSaved, run: () => setTab('list') });
    } catch (error) {
      console.error('Recipe not saved:', error);
      showToast(t.saveFailed, 'error');
    }
  };

  const saveAppRecipe = (r: StoredRecipe) => {
    if (savedIds.has(r.id)) return;
    return save({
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

  const remove = async (id: string) => {
    if (!userId) return false;
    try {
      await deleteUserRecipe(userId, id);
      await loadSaved();
      showToast(t.deletedToast);
      return true;
    } catch (error) {
      console.error('Recipe not deleted:', error);
      showToast(t.deleteFailed, 'error');
      return false;
    }
  };

  const logout = async () => {
    setGuestSession(false);
    await signOutFirebase();
    setUser(null);
    setTab('explore');
    showToast(t.loggedOut);
  };

  const toastView = (
    <div ref={toastBox} popover="manual" role="status" className={`fixed inset-auto bottom-20 left-1/2 -translate-x-1/2 m-0 w-max max-w-[calc(100%-2rem)] px-5 py-3.5 rounded-2xl shadow-2xl items-center gap-4 text-white font-medium text-sm border-0 ${toast ? 'flex' : 'hidden'} ${toast?.type === 'error' ? 'bg-red-700' : 'bg-[#2d2d2a]'}`}>
      <span>{toast?.message}</span>
      {toast?.action && (
        <button type="button" onClick={() => { toast.action!.run(); setToast(null); }} className="font-bold text-amber-300 py-1 shrink-0 cursor-pointer">{toast.action.label}</button>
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

  const browse = { recipes, lang, savedIds, onSave: saveAppRecipe, showToast };
  const tabs = [
    { id: 'explore', Icon: Compass, short: t.tabExplore, long: t.tabExplore },
    { id: 'country', Icon: Globe, short: t.tabCountry, long: t.tabCountry },
    { id: 'pantry', Icon: Sparkles, short: t.tabPantryShort, long: t.tabPantry },
    { id: 'list', Icon: BookOpen, short: t.tabSavedShort, long: t.tabSaved },
  ] as const;

  return (
    <div className="h-screen bg-[#f5f5f0] flex flex-col overflow-hidden text-[#2d2d2a]">
      <header className="h-18 md:h-20 flex items-center px-4 md:px-10 border-b border-[#e5e5df] justify-between gap-2 bg-white shrink-0">
        <Brand lang={lang} />
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <LanguageSwitch lang={lang} setLang={setLang} />
          <div className="hidden md:flex items-center gap-3 bg-[#f8f8f5] px-4 py-1.5 rounded-full border border-[#e5e5df]">
            {user.avatar ? <img src={user.avatar} alt="" className="w-7 h-7 rounded-full object-cover" /> : <div className="w-7 h-7 rounded-full bg-[#5a5a40] text-white flex items-center justify-center font-bold text-xs" aria-hidden>{(isGuest ? t.guestName : user.name).charAt(0).toUpperCase()}</div>}
            <div>
              <p className="text-xs font-bold leading-none">{isGuest ? t.guestName : user.name}</p>
              <p className="text-[11px] text-[#6e6e62] mt-0.5">{isGuest ? t.guestStatus : user.email}</p>
            </div>
          </div>
          <button type="button" onClick={() => setSettingsOpen(true)} aria-label={t.settings} title={t.settings} className="p-2.5 text-[#5c5c4e] cursor-pointer"><Settings className="w-5 h-5" aria-hidden /></button>
          <button type="button" onClick={logout} aria-label={t.logout} title={t.logout} className="p-2.5 text-[#5c5c4e] hover:text-red-700 cursor-pointer"><LogOut className="w-5 h-5" aria-hidden /></button>
          <button type="button" onClick={() => setTab('pantry')} className="bg-[#5a5a40] text-white px-5 py-2.5 rounded-full font-bold text-sm hidden lg:flex items-center gap-1.5 cursor-pointer"><Plus className="w-4 h-4" aria-hidden /> {t.generateRecipeBtn}</button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        {recipeState === 'error' && tab !== 'pantry' && tab !== 'list' ? (
          <div className="h-full flex flex-col items-center justify-center gap-4 p-8 text-center" role="alert">
            <p className="font-bold">{t.recipesFailed}</p>
            <button type="button" onClick={startRecipes} className="bg-[#5a5a40] text-white px-6 py-3 rounded-full font-bold cursor-pointer">{t.retry}</button>
          </div>
        ) : tab === 'explore' ? (
          <ExploreView {...browse} />
        ) : tab === 'country' ? (
          <CountryView {...browse} onRecipesChanged={reloadRecipes} onOpenAIGenerator={(id) => { setAiCountry(id); setTab('pantry'); }} />
        ) : tab === 'pantry' ? (
          <PantryView lang={lang} countryId={aiCountry} onCountryChange={setAiCountry} onSave={(r) => save(r)} showToast={showToast} />
        ) : (
          <SavedView saved={saved} status={savedState} offline={offlineCopy} recipes={recipes} lang={lang} onRefresh={loadSaved} onDelete={remove} showToast={showToast} />
        )}
      </main>

      <nav className="h-16 bg-white border-t border-[#e5e5df] flex justify-around md:justify-center md:gap-8 shrink-0 px-2">
        {tabs.map(({ id, Icon, short, long }) => (
          <button key={id} type="button" onClick={() => setTab(id)} aria-current={tab === id ? 'page' : undefined}
            className={`flex flex-1 md:flex-none flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-[11px] sm:text-sm px-1 sm:px-3 border-b-2 cursor-pointer ${tab === id ? 'text-[#5a5a40] border-[#5a5a40]' : 'text-[#6e6e62] border-transparent'}`}>
            <span className="relative">
              <Icon className={`h-5 w-5 ${id === 'pantry' ? 'text-amber-600' : ''}`} aria-hidden />
              {id === 'list' && saved.length > 0 && <span className="absolute -top-1.5 -right-3 bg-amber-700 text-white text-[10px] rounded-full min-w-4 h-4 px-1 flex items-center justify-center">{saved.length}</span>}
            </span>
            <span className="sm:hidden">{short}</span>
            <span className="hidden sm:inline">{long}</span>
          </button>
        ))}
      </nav>

      {settingsOpen && <SettingsDialog lang={lang} setLang={setLang} recipes={recipes} onRecipesChanged={reloadRecipes} onClose={() => setSettingsOpen(false)} showToast={showToast} />}
      {toastView}
    </div>
  );
}
