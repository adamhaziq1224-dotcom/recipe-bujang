/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Sparkles, Plus, Clock, ChefHat, CheckCircle2, X, ArrowLeft, 
  Compass, Search, LogOut, User as UserIcon, Flame, Bookmark, 
  Utensils, Globe, Star, Trash2, Video, ExternalLink, Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { EXPLORE_RECIPES, ExploreRecipe } from './data/exploreRecipes';
import { POPULAR_COUNTRIES } from './data/countries';
import { TRANSLATIONS, Language } from './utils/translations';
import { getLocalizedRecipe, getFoodImageUrl } from './utils/recipeTranslator';
import {
  auth,
  signInWithGooglePopup,
  signOutFirebase,
  subscribeToAuth,
  syncUserProfile,
  fetchUserSavedRecipes,
  saveUserRecipe,
  deleteUserRecipe,
  updateSavedRecipeRating,
  saveUserRating,
  fetchExploreCatalogFromFirestore,
  sanitizeDocId,
} from './firebase';
import { apiUrl, wakeServer } from './native/api';
import { useAndroidBack } from './native/backButton';
import { GUEST_UID, isGuestSession, setGuestSession } from './guest';

async function generateRecipeFromPantry(ingredientsText: string, countryName?: string, lang: Language = 'ms') {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 90000);

  try {
    const response = await fetch(apiUrl('/api/generate-recipe', lang), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        ingredientsText,
        countryName: countryName && countryName !== 'Semua' && countryName !== 'All' ? countryName : '',
        lang,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        data?.error ||
          (lang === 'en'
            ? 'Failed to generate recipe from AI. Please try again.'
            : 'Gagal menjana resepi daripada AI. Sila cuba lagi.')
      );
    }

    return {
      ...data,
      image: getFoodImageUrl(data.image_search_query, data.title),
    };
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new Error(
        lang === 'en'
          ? 'Recipe generation took too long. Please try again.'
          : 'Penjanaan resepi mengambil masa terlalu lama. Sila cuba lagi.'
      );
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

interface UserProfile {
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  isDemo?: boolean;
}

const GUEST_PROFILE: UserProfile = { id: GUEST_UID, name: 'Guest', email: '' };

function AuthModal({ 
  isOpen, 
  onClose, 
  onLoginSuccess,
  showToast,
  lang = 'ms'
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onLoginSuccess: (user: UserProfile) => void;
  showToast: (m: string, t?: 'success'|'error') => void;
  lang?: Language;
}) {
  const [loading, setLoading] = useState(false);
  const t = TRANSLATIONS[lang];

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      onLoginSuccess({
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
        email: fbUser.email || '',
        avatar: fbUser.photoURL || undefined,
      });
      showToast(t.loginSuccess, 'success');
      onClose();
    } catch (e: any) {
      showToast(
        lang === 'en'
          ? e?.message || 'Google Sign-In failed. Please try again.'
          : e?.message || 'Log masuk Google gagal. Sila cuba lagi.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-[32px] p-8 max-w-md w-full border border-[#e5e5df] shadow-2xl relative"
      >
        <button 
          onClick={onClose}
          className="absolute right-6 top-6 text-[#8e8e8e] hover:text-[#5a5a40] transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white mx-auto mb-4 shadow-md">
            <ChefHat className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-serif font-bold italic text-[#3a3a2a]">{t.loginTitle}</h2>
          <p className="text-sm text-[#8e8e8e] mt-2">
            {t.loginSubtitle}
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white border border-[#e5e5df] text-[#3a3a2a] py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-sm hover:bg-[#f8f8f5] active:scale-95 transition-all text-sm md:text-base cursor-pointer disabled:opacity-60"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            {loading ? (lang === 'en' ? 'Signing in...' : 'Sedang log masuk...') : t.loginGoogle}
          </button>
        </div>

        <p className="text-[11px] text-[#8e8e8e] text-center mt-6">
          {t.loginTerms}
        </p>
      </motion.div>
    </div>
  );
}

function StarRatingDisplay({ rating = 4.8, count = 120 }: { rating?: number; count?: number }) {
  const displayScore = Number(rating || 4.8).toFixed(1);
  return (
    <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-900 px-2.5 py-1 rounded-full text-xs font-bold border border-amber-200 shadow-2xs">
      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 shrink-0" />
      <span>{displayScore}</span>
      {count !== undefined && <span className="text-amber-700/70 font-normal">({count})</span>}
    </div>
  );
}

function InteractiveStarRating({ 
  recipeId, 
  title, 
  currentRating = 4.8, 
  ratingCount = 120,
  showToast,
  lang = 'ms'
}: { 
  recipeId?: any; 
  title: string; 
  currentRating?: number; 
  ratingCount?: number;
  showToast?: (m: string, t?: 'success'|'error') => void;
  lang?: Language;
}) {
  const t = TRANSLATIONS[lang];
  const [userRating, setUserRating] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('pantry_user_ratings');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed[title] || 0;
      }
    } catch (e) {}
    return 0;
  });
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [avgRating, setAvgRating] = useState<number>(currentRating);
  const [totalVotes, setTotalVotes] = useState<number>(ratingCount);

  const handleRate = async (stars: number) => {
    setUserRating(stars);
    const newVotes = userRating === 0 ? totalVotes + 1 : totalVotes;
    const newAvg = Number((((avgRating * totalVotes) + stars) / newVotes).toFixed(1));
    setAvgRating(newAvg);
    setTotalVotes(newVotes);

    try {
      const saved = JSON.parse(localStorage.getItem('pantry_user_ratings') || '{}');
      saved[title] = stars;
      localStorage.setItem('pantry_user_ratings', JSON.stringify(saved));
    } catch (e) {}

    const uid = auth.currentUser?.uid;
    if (uid) {
      try {
        await saveUserRating(uid, title, stars);
        if (recipeId) {
          await updateSavedRecipeRating(uid, String(recipeId), newAvg, newVotes);
        }
      } catch (e) {
        console.warn('Firestore rating sync notice:', e);
      }
    }

    if (showToast) {
      const msg = t.ratingToast.replace('{stars}', String(stars)).replace('{title}', title);
      showToast(msg, 'success');
    }
  };

  return (
    <div className="bg-amber-50/80 border border-amber-200 p-4 md:p-5 rounded-2xl my-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
          <h4 className="font-bold text-[#3a3a2a] text-sm md:text-base">{t.fiveStarRating}</h4>
        </div>
        <p className="text-xs text-[#5a5a40]">
          {t.averageScore} <strong className="text-amber-800">{avgRating.toFixed(1)} ★</strong> ({totalVotes} {t.votersCount})
        </p>
      </div>

      <div className="flex flex-col items-start md:items-end gap-1">
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= (hoverRating || userRating);
            return (
              <button
                key={star}
                type="button"
                onClick={() => handleRate(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 transition-transform hover:scale-125 focus:outline-none cursor-pointer"
                title={`Star ${star}`}
              >
                <Star className={`w-6 h-6 ${active ? 'fill-amber-400 text-amber-500' : 'text-gray-300'}`} />
              </button>
            );
          })}
        </div>
        {userRating > 0 && (
          <span className="text-[11px] font-bold text-amber-800">{t.yourRating} {userRating} / 5 ★</span>
        )}
      </div>
    </div>
  );
}

function RecipeDetail({ 
  recipe: rawRecipe, 
  onBack,
  onSaveRecipe,
  isSaved,
  onDeleteRecipe,
  showToast,
  lang = 'ms'
}: { 
  recipe: any; 
  onBack: () => void;
  onSaveRecipe?: (rec: any) => void;
  isSaved?: boolean;
  onDeleteRecipe?: (id: any, title?: string) => void;
  showToast?: (m: string, t?: 'success'|'error') => void;
  lang?: Language;
}) {
  const t = TRANSLATIONS[lang];
  const recipe = getLocalizedRecipe(rawRecipe, lang);

  const parseList = (raw: any) => {
    if (!raw) return [];
    if (Array.isArray(raw)) return raw;
    try {
      return JSON.parse(raw);
    } catch {
      if (typeof raw === 'string') return raw.replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean);
      return [];
    }
  };

  const ingredients = parseList(recipe.ingredients);
  const steps = parseList(recipe.instructions || recipe.steps);
  const youtubeLink = recipe.youtubeUrl || `https://www.youtube.com/results?search_query=resepi+${encodeURIComponent(recipe.title)}`;

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8 relative">
      <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-sm border border-[#e5e5df] overflow-hidden mb-20">
        {recipe.image && (
          <div className="relative h-64 md:h-80 w-full overflow-hidden">
            <img 
              src={recipe.image} 
              alt={recipe.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"></div>
            <button 
              onClick={onBack} 
              className="absolute top-6 left-6 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 text-[#3a3a2a] font-bold text-sm shadow-md hover:bg-white transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.backBtn}
            </button>
          </div>
        )}

        <div className="p-6 md:p-12">
          {!recipe.image && (
            <button onClick={onBack} className="flex items-center gap-2 text-[#8e8e8e] hover:text-[#5a5a40] mb-8 font-medium transition-colors cursor-pointer">
              <ArrowLeft className="w-5 h-5" />
              {t.backBtn}
            </button>
          )}
          
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
             <div className="flex items-center gap-2 flex-wrap">
               <span className="inline-flex items-center gap-1 bg-[#f5f5f0] text-[#5a5a40] px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#5a5a40]/20 w-max">
                  {recipe.cuisine_type || recipe.category || 'Umum'}
               </span>
               {recipe.prepTime && (
                 <span className="inline-flex items-center gap-1 bg-[#fcfcf9] text-[#8e8e8e] px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#e5e5df]">
                   <Clock className="w-3 h-3" /> {recipe.prepTime}
                 </span>
               )}
               {recipe.cost && (
                 <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-amber-200">
                   {recipe.cost}
                 </span>
               )}
               <a
                 href={youtubeLink}
                 target="_blank"
                 rel="noopener noreferrer"
                 className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-1 rounded-full text-[11px] font-bold transition-all shadow-sm cursor-pointer"
               >
                 <Video className="w-3.5 h-3.5" />
                 <span>{t.videoTutorial}</span>
                 <ExternalLink className="w-3 h-3 opacity-80" />
               </a>
             </div>

             <div className="flex items-center gap-2">
               {onSaveRecipe && (
                 <motion.button
                   whileTap={{ scale: 0.9 }}
                   onClick={() => onSaveRecipe(recipe)}
                   className={`px-5 py-2.5 rounded-full font-bold text-xs md:text-sm flex items-center gap-2 transition-all cursor-pointer ${
                     isSaved 
                       ? 'bg-green-100 text-green-800 border border-green-200 cursor-default shadow-xs' 
                       : 'bg-[#5a5a40] text-white hover:bg-[#4a4a35] shadow-md'
                   }`}
                 >
                   {isSaved ? <CheckCircle2 className="w-4 h-4 text-green-600" /> : <Bookmark className="w-4 h-4" />}
                   {isSaved ? t.savedInCollectionBtn : t.saveToListBtn}
                 </motion.button>
               )}

               {onDeleteRecipe && (recipe.id || recipe.title) && (
                 <button
                   onClick={() => onDeleteRecipe(recipe.id, recipe.title)}
                   className="px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-full font-bold text-xs md:text-sm flex items-center gap-2 transition-all cursor-pointer"
                 >
                   <Trash2 className="w-4 h-4" />
                   {t.deleteBtn}
                 </button>
               )}
             </div>
          </div>

          <h2 className="text-3xl md:text-5xl font-serif font-bold italic text-[#3a3a2a] leading-tight mb-4">
            {recipe.title}
          </h2>

          <p className="text-base md:text-lg text-[#5a5a40] mb-6 whitespace-pre-wrap leading-relaxed">
            {recipe.description}
          </p>

          <InteractiveStarRating 
            recipeId={recipe.id}
            title={recipe.title}
            currentRating={recipe.rating || 4.8}
            ratingCount={recipe.ratingCount || recipe.rating_count || 120}
            showToast={showToast}
            lang={lang}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h3 className="text-xs uppercase tracking-widest text-[#5a5a40] font-bold border-b border-[#e5e5df] pb-2 mb-6 flex items-center gap-2">
                <Utensils className="w-4 h-4" /> {t.ingredientsHeading}
              </h3>
              <ul className="space-y-4">
                {ingredients.length === 0 ? <p className="text-[#8e8e8e]">{lang === 'en' ? 'No ingredients list.' : 'Tiada senarai bahan.'}</p> : ingredients.map((ing: string, i: number) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-[#5a5a40] rounded-full mt-2 shrink-0"></div>
                    <span className="text-[#3a3a2a] text-sm md:text-base leading-relaxed">{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs uppercase tracking-widest text-[#5a5a40] font-bold border-b border-[#e5e5df] pb-2 mb-6 flex items-center gap-2">
                <ChefHat className="w-4 h-4" /> {t.stepsHeading}
              </h3>
              <ol className="space-y-6">
                {steps.length === 0 ? <p className="text-[#8e8e8e]">{lang === 'en' ? 'No preparation steps.' : 'Tiada langkah penyediaan.'}</p> : steps.map((step: string, i: number) => (
                  <li key={i} className="flex gap-4 items-start">
                    <span className="font-serif italic font-bold text-[#5a5a40] text-xl leading-none mt-1 shrink-0 w-8">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <p className="text-[#3a3a2a] text-sm md:text-base leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmDeleteModal({
  isOpen,
  title,
  onClose,
  onConfirm,
  isDeleting,
  lang = 'ms'
}: {
  isOpen: boolean;
  title: string;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  lang?: Language;
}) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-[28px] p-6 md:p-8 max-w-md w-full border border-[#e5e5df] shadow-2xl relative"
        >
          <button onClick={onClose} disabled={isDeleting} className="absolute right-5 top-5 text-gray-400 hover:text-gray-700 cursor-pointer">
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mb-4 shadow-inner">
              <Trash2 className="w-7 h-7" />
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {lang === 'en' ? 'Delete Recipe' : 'Padam Resepi'}
            </h3>

            <p className="text-sm text-gray-600 mb-6 leading-relaxed">
              {lang === 'en' ? 'Are you sure you want to remove ' : 'Adakah anda pasti mahu membuang resepi '} <strong className="text-gray-900">"{title}"</strong>?
            </p>

            <div className="flex items-center justify-end gap-3 w-full">
              <button
                onClick={onClose}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-2xl text-xs md:text-sm transition-all cursor-pointer"
              >
                {lang === 'en' ? 'Cancel' : 'Batal'}
              </button>

              <button
                onClick={onConfirm}
                disabled={isDeleting}
                className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl text-xs md:text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  lang === 'en' ? 'Delete' : 'Buang'
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

function RecipeList({ 
  refreshTrigger, 
  onRefresh,
  showToast,
  onRecipeDeleted,
  lang = 'ms',
  userProfile
}: {
  refreshTrigger: number; 
  onRefresh: () => void;
  showToast: (m: string, t?: 'success'|'error') => void;
  onRecipeDeleted?: () => void;
  lang?: Language;
  userProfile?: UserProfile | null;
}) {
  const t = TRANSLATIONS[lang];
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRecipe, setSelectedRecipe] = useState<any | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{ id: number | string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useAndroidBack(!!selectedRecipe, () => setSelectedRecipe(null));
  useAndroidBack(!!pendingDelete, () => {
    if (!isDeleting) setPendingDelete(null);
  });

  useEffect(() => {
    fetchRecipes();
  }, [refreshTrigger, userProfile?.id]);

  const fetchRecipes = async () => {
    setLoading(true);
    setError('');
    try {
      if (!userProfile?.id) {
        setRecipes([]);
        setLoading(false);
        return;
      }
      const loadedRecipes = await fetchUserSavedRecipes(userProfile.id);
      setRecipes(loadedRecipes);
    } catch (e: any) {
      console.error('Firestore fetch saved recipes failed:', e);
      setError(lang === 'en' ? 'Unable to load saved recipes.' : 'Gagal memuatkan resepi tersimpan.');
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDelete = (id: number | string, title: string) => {
    setPendingDelete({ id, title });
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !userProfile?.id) return;

    setIsDeleting(true);
    const { id, title } = pendingDelete;

    try {
      const targetId = id ? String(id) : sanitizeDocId(title, 'recipe');
      await deleteUserRecipe(userProfile.id, targetId);

      const successMsg = lang === 'en'
        ? `Recipe "${title}" deleted!`
        : `Resepi berjaya dibuang`;

      showToast(successMsg, 'success');

      if (selectedRecipe && (selectedRecipe.id === id || selectedRecipe.title === title)) {
        setSelectedRecipe(null);
      }

      await fetchRecipes();
      if (onRecipeDeleted) onRecipeDeleted();
      if (onRefresh) onRefresh();
    } catch (e: any) {
      console.error('Firestore delete error:', e);
      showToast(lang === 'en' ? 'Failed to delete recipe.' : 'Gagal membuang resepi.', 'error');
    } finally {
      setIsDeleting(false);
      setPendingDelete(null);
    }
  };

  const parseArrayCount = (val: any) => {
    if (Array.isArray(val)) return val.length;
    try {
      return JSON.parse(val).length;
    } catch (e) {
      if (typeof val === 'string') return val.split(',').length;
      return 0;
    }
  };

  if (selectedRecipe) {
    return (
      <>
        <ConfirmDeleteModal 
          isOpen={!!pendingDelete}
          title={pendingDelete?.title || ''}
          onClose={() => setPendingDelete(null)}
          onConfirm={handleConfirmDelete}
          isDeleting={isDeleting}
          lang={lang}
        />
        <RecipeDetail 
          recipe={selectedRecipe} 
          onBack={() => setSelectedRecipe(null)} 
          onDeleteRecipe={(id) => handleRequestDelete(id || selectedRecipe.id, selectedRecipe.title)}
          showToast={showToast}
          lang={lang}
        />
      </>
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <ConfirmDeleteModal 
        isOpen={!!pendingDelete}
        title={pendingDelete?.title || ''}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        lang={lang}
      />

      <div className="max-w-5xl mx-auto space-y-6 pb-20">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold italic text-[#3a3a2a]">{t.savedRecipesTitle}</h2>
            <p className="text-[#8e8e8e] mt-2">{t.savedRecipesSubtitle}</p>
          </div>
          <button onClick={onRefresh} className="p-2.5 bg-white rounded-full shadow-sm text-[#5a5a40] hover:bg-[#f0f0e8] border border-[#e5e5df] transition-colors cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <div className="w-8 h-8 border-4 border-[#5a5a40] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-100 text-center">
            <p>Gagal memuatkan resepi:</p>
            <p className="font-bold">{error}</p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="bg-white p-12 rounded-[32px] border border-[#e5e5df] text-center shadow-sm">
            <BookOpen className="w-12 h-12 text-[#d1c2ad] mx-auto mb-4" />
            <h3 className="text-[#5a5a40] font-bold text-lg">{t.noSavedRecipesTitle}</h3>
            <p className="text-[#8e8e8e] mt-2 text-sm">{t.noSavedRecipesSub}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((rawR, i) => {
              const r = getLocalizedRecipe(rawR, lang);
              return (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.05 }}
                key={r.id || i} 
                onClick={() => setSelectedRecipe(rawR)}
                className="bg-white p-6 rounded-[24px] shadow-sm border border-[#e5e5df] flex flex-col hover:shadow-md transition-shadow relative overflow-hidden group cursor-pointer"
              >
                {r.cuisine_type?.includes('Bujang AI') && (
                  <div className="absolute top-0 right-0 bg-[#e9dcc9] text-[#5a5a40] text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 border-b border-l border-[#d1c2ad]">
                    <Sparkles className="w-3 h-3" /> {t.aiCustomTag}
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4 mt-2">
                  <span className="inline-flex items-center gap-1 bg-[#f5f5f0] text-[#5a5a40] px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#5a5a40]/20">
                    {r.cuisine_type || 'Umum'}
                  </span>

                  <button
                    disabled={isDeleting && pendingDelete?.id === r.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRequestDelete(r.id, r.title);
                    }}
                    title={t.deleteBtn}
                    className="p-2 rounded-full transition-all cursor-pointer shadow-2xs text-red-500 hover:text-white hover:bg-red-600 bg-red-50 border border-red-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <h3 className="text-lg font-bold text-[#3a3a2a] mb-2 leading-tight">{r.title}</h3>
                
                <p className="text-sm text-[#8e8e8e] line-clamp-2 mb-6 flex-1 whitespace-pre-wrap">
                  {r.description || 'Tiada deskripsi'}
                </p>
                
                <div className="pt-4 border-t border-[#e5e5df] flex justify-between items-center text-xs font-medium text-[#8e8e8e]">
                  <span>
                    {t.ingredientsCount.replace('{count}', String(parseArrayCount(r.ingredients)))} • {t.stepsCount.replace('{count}', String(parseArrayCount(r.instructions)))}
                  </span>
                  <a
                    href={`https://www.youtube.com/results?search_query=resepi+${encodeURIComponent(r.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-red-600 font-bold hover:underline flex items-center gap-1"
                  >
                    <Video className="w-3.5 h-3.5" /> {t.videoShort}
                  </a>
                </div>
              </motion.div>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
}

function ExploreView({ 
  onSaveToCollection,
  savedTitles,
  showToast,
  onNavigateToSaved,
  lang = 'ms'
}: { 
  onSaveToCollection: (rec: ExploreRecipe) => void;
  savedTitles: string[];
  showToast: (m: string, t?: 'success'|'error') => void;
  onNavigateToSaved?: () => void;
  lang?: Language;
}) {
  const t = TRANSLATIONS[lang];
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedExploreRecipe, setSelectedExploreRecipe] = useState<ExploreRecipe | null>(null);
  useAndroidBack(!!selectedExploreRecipe, () => setSelectedExploreRecipe(null));
  const [dbRecipes, setDbRecipes] = useState<any[]>(EXPLORE_RECIPES);

  useEffect(() => {
    let active = true;
    async function fetchExploreRecipes() {
      try {
        const data = await fetchExploreCatalogFromFirestore();
        if (active && data.length > 0) {
          const existingTitles = new Set(EXPLORE_RECIPES.map(r => r.title));
          const extra = data.filter(d => d.title && !existingTitles.has(d.title));
          if (extra.length > 0) {
            setDbRecipes([...extra, ...EXPLORE_RECIPES]);
          }
        }
      } catch (err) {
        console.warn('Explore catalog Firestore notice:', err);
      }
    }
    fetchExploreRecipes();
    return () => { active = false; };
  }, []);

  const categories = ['Semua', 'Western', 'Timur Tengah', 'Melayu', 'Asia', 'Fast Food'];

  const filteredRecipes = dbRecipes.filter(rawItem => {
    const item = getLocalizedRecipe(rawItem, lang);
    const matchesCategory = selectedCategory === 'Semua' || 
      rawItem.category === selectedCategory || 
      item.category === selectedCategory;

    const tags = Array.isArray(rawItem.tags) ? rawItem.tags : [];
    const searchLower = searchQuery.toLowerCase().trim();

    const matchesSearch = searchLower === '' || 
      (item.title && item.title.toLowerCase().includes(searchLower)) ||
      (rawItem.title && rawItem.title.toLowerCase().includes(searchLower)) ||
      (item.description && item.description.toLowerCase().includes(searchLower)) ||
      tags.some((tag: string) => tag.toLowerCase().includes(searchLower));

    return matchesCategory && matchesSearch;
  });

  if (selectedExploreRecipe) {
    const isSaved = savedTitles.includes(selectedExploreRecipe.title);
    return (
      <RecipeDetail 
        recipe={selectedExploreRecipe} 
        onBack={() => setSelectedExploreRecipe(null)}
        onSaveRecipe={() => onSaveToCollection(selectedExploreRecipe)}
        isSaved={isSaved}
        showToast={showToast}
        lang={lang}
      />
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8 pb-24">
        {/* Banner Section */}
        <div className="bg-[#5a5a40] text-white p-8 md:p-10 rounded-[36px] shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-lg">
            <span className="inline-flex items-center gap-1.5 bg-white/20 text-white px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Globe className="w-3.5 h-3.5" /> {t.exploreBadge}
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold italic leading-tight">
              {t.exploreTitle}
            </h2>
            <p className="text-white/80 text-sm md:text-base mt-2">
              {t.exploreSubtitle}
            </p>
          </div>
          <div className="w-24 h-24 md:w-32 md:w-32 bg-white/10 rounded-full flex items-center justify-center shrink-0 border border-white/20">
            <Utensils className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="space-y-4">
          <div className="relative max-w-xl">
            <Search className="absolute left-5 top-4 w-5 h-5 text-[#8e8e8e]" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder} 
              className="w-full bg-white border border-[#e5e5df] rounded-2xl pl-13 pr-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5a5a40] shadow-sm"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-4 top-3.5 text-[#8e8e8e] hover:text-[#5a5a40]">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat 
                    ? 'bg-[#2d2d2a] text-white shadow-md' 
                    : 'bg-white text-[#5a5a40] border border-[#e5e5df] hover:bg-[#f8f8f5]'
                }`}
              >
                {cat === 'Semua' ? t.allCategories : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Recipe Cards Grid */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm font-bold text-[#5a5a40]">
              {t.showingRecipes.replace('{count}', String(filteredRecipes.length))} {selectedCategory !== 'Semua' ? `${t.categoryPrefix} ${selectedCategory}` : ''}
            </p>
          </div>

          {filteredRecipes.length === 0 ? (
            <div className="bg-white p-12 rounded-[32px] border border-[#e5e5df] text-center shadow-sm">
              <Search className="w-12 h-12 text-[#d1c2ad] mx-auto mb-4" />
              <h3 className="text-[#5a5a40] font-bold text-lg">{t.noRecipesFound}</h3>
              <p className="text-[#8e8e8e] mt-2 text-sm">{t.noRecipesSub}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecipes.map((rawItem, idx) => {
                const item = getLocalizedRecipe(rawItem, lang);
                const isSaved = savedTitles.includes(rawItem.title) || savedTitles.includes(item.title);

                return (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    key={item.id}
                    className="bg-white rounded-[28px] border border-[#e5e5df] shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-gray-100 cursor-pointer" onClick={() => setSelectedExploreRecipe(rawItem)}>
                      <img 
                        src={item.image} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                        <span className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#5a5a40] border border-[#e5e5df]">
                          {item.country}
                        </span>
                        <span className="bg-[#5a5a40]/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
                          {item.category}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <StarRatingDisplay rating={item.rating} count={item.ratingCount} />
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="cursor-pointer" onClick={() => setSelectedExploreRecipe(rawItem)}>
                        <div className="flex items-center gap-3 text-xs text-[#8e8e8e] font-medium mb-2 flex-wrap">
                          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#5a5a40]" /> {item.prepTime}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-500" /> {item.calories}</span>
                          <span>•</span>
                          <span className="text-green-700 font-bold">{item.difficulty}</span>
                          {item.youtubeUrl && (
                            <>
                              <span>•</span>
                              <a 
                                href={item.youtubeUrl} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                className="text-red-600 font-bold hover:underline flex items-center gap-1"
                              >
                                <Video className="w-3.5 h-3.5" /> YouTube
                              </a>
                            </>
                          )}
                        </div>

                        <h3 className="text-lg font-bold text-[#3a3a2a] group-hover:text-[#5a5a40] transition-colors leading-snug">
                          {item.title}
                        </h3>

                        <p className="text-xs text-[#5c5c4e] dark:text-[#a0a090] mt-2 line-clamp-2 leading-relaxed font-normal">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#e5e5df] flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedExploreRecipe(rawItem)}
                          className="text-xs font-bold text-[#5a5a40] hover:underline cursor-pointer"
                        >
                          {t.viewHowToCook}
                        </button>

                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={() => onSaveToCollection(rawItem)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                            isSaved 
                              ? 'bg-green-100 text-green-800 border border-green-200 cursor-default shadow-2xs' 
                              : 'bg-[#f0f0e8] text-[#5a5a40] hover:bg-[#5a5a40] hover:text-white'
                          }`}
                        >
                          {isSaved ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                          {isSaved ? t.savedBtn : t.saveBtn}
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CountryView({
  onSaveToCollection,
  savedTitles,
  showToast,
  onOpenAIGenerator,
  lang = 'ms'
}: {
  onSaveToCollection: (rec: ExploreRecipe) => void;
  savedTitles: string[];
  showToast: (m: string, t?: 'success'|'error') => void;
  onOpenAIGenerator: (countryName: string) => void;
  lang?: Language;
}) {
  const t = TRANSLATIONS[lang];
  const [selectedCountry, setSelectedCountry] = useState<string>('Semua');
  useAndroidBack(selectedCountry !== 'Semua', () => setSelectedCountry('Semua'));
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedExploreRecipe, setSelectedExploreRecipe] = useState<ExploreRecipe | null>(null);
  useAndroidBack(!!selectedExploreRecipe, () => setSelectedExploreRecipe(null));
  const [dbRecipes, setDbRecipes] = useState<any[]>(EXPLORE_RECIPES);

  useEffect(() => {
    let active = true;
    async function fetchExploreRecipes() {
      try {
        const data = await fetchExploreCatalogFromFirestore();
        if (active && data.length > 0) {
          const existingTitles = new Set(EXPLORE_RECIPES.map(r => r.title));
          const extra = data.filter(d => d.title && !existingTitles.has(d.title));
          if (extra.length > 0) {
            setDbRecipes([...extra, ...EXPLORE_RECIPES]);
          }
        }
      } catch (err) {
        console.warn('Country catalog Firestore notice:', err);
      }
    }
    fetchExploreRecipes();
    return () => { active = false; };
  }, []);

  const regions = ['Semua', 'Asia Tenggara', 'Asia Timur', 'Asia Selatan', 'Eropah', 'Timur Tengah', 'Amerika', 'Afrika', 'Oceania', 'Karibia'];

  const filteredCountries = POPULAR_COUNTRIES.filter(c => {
    const matchesRegion = selectedRegion === 'Semua' || c.region === selectedRegion;
    const matchesSearch = searchQuery.trim() === '' || 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.famousDish.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const recipesForCountry = dbRecipes.filter(r => {
    if (selectedCountry === 'Semua') return true;
    const item = getLocalizedRecipe(r, lang);
    const tags = Array.isArray(r.tags) ? r.tags : [];
    return r.country === selectedCountry || item.country === selectedCountry || tags.includes(selectedCountry);
  });

  if (selectedExploreRecipe) {
    const isSaved = savedTitles.includes(selectedExploreRecipe.title);
    return (
      <RecipeDetail 
        recipe={selectedExploreRecipe} 
        onBack={() => setSelectedExploreRecipe(null)}
        onSaveRecipe={() => onSaveToCollection(selectedExploreRecipe)}
        isSaved={isSaved}
        showToast={showToast}
        lang={lang}
      />
    );
  }

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8 pb-24">
        {/* Banner Section */}
        <div className="bg-[#3a3a2a] text-white p-8 md:p-10 rounded-[36px] shadow-lg relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="relative z-10 max-w-xl">
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-amber-950 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Globe className="w-3.5 h-3.5" /> {t.countryBadge}
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold italic leading-tight">
              {t.countryTitle}
            </h2>
            <p className="text-white/80 text-sm md:text-base mt-2">
              {t.countrySubtitle}
            </p>
          </div>
          <div className="w-24 h-24 md:w-32 md:w-32 bg-white/10 rounded-full flex items-center justify-center shrink-0 border border-white/20">
            <span className="text-5xl">🌐</span>
          </div>
        </div>

        {/* Country Search & Filter */}
        <div className="space-y-4">
          <div className="relative max-w-xl">
            <Search className="absolute left-5 top-4 w-5 h-5 text-[#8e8e8e]" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.countrySearchPlaceholder} 
              className="w-full bg-white border border-[#e5e5df] rounded-2xl pl-13 pr-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5a5a40] shadow-sm"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-4 top-3.5 text-[#8e8e8e] hover:text-[#5a5a40]">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {regions.map(reg => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                className={`px-4 py-2 rounded-full text-xs md:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedRegion === reg 
                    ? 'bg-[#2d2d2a] text-white shadow-md' 
                    : 'bg-white text-[#5a5a40] border border-[#e5e5df] hover:bg-[#f8f8f5]'
                }`}
              >
                {reg === 'Semua' ? t.allCategories : reg}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Country Active Badge */}
        {selectedCountry !== 'Semua' && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-3xl">
                {POPULAR_COUNTRIES.find(c => c.name === selectedCountry)?.flag || '🏁'}
              </span>
              <div>
                <h3 className="font-bold text-[#3a3a2a] text-base">
                  {t.recipesFromCountry.replace('{country}', selectedCountry)}
                </h3>
                <p className="text-xs text-[#5a5a40]">
                  {t.recipesAvailable.replace('{count}', String(recipesForCountry.length))}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAIGenerator(selectedCountry)}
                className="bg-[#5a5a40] text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 hover:bg-[#4a4a35] transition-all shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{t.generateAIForCountry.replace('{country}', selectedCountry)}</span>
              </button>

              <button
                onClick={() => setSelectedCountry('Semua')}
                className="px-3 py-2 bg-white text-gray-700 hover:bg-gray-100 rounded-full border border-gray-200 text-xs font-bold transition-colors cursor-pointer"
              >
                {t.showAllCountries}
              </button>
            </div>
          </div>
        )}

        {/* 50 Countries Grid Selector */}
        {selectedCountry === 'Semua' && (
          <div>
            <h3 className="text-lg font-bold text-[#3a3a2a] mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#5a5a40]" />
              {t.popularCountriesHeading.replace('{count}', String(filteredCountries.length))}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {filteredCountries.map(country => {
                const count = EXPLORE_RECIPES.filter(r => r.country === country.name).length;
                return (
                  <button
                    key={country.id}
                    onClick={() => setSelectedCountry(country.name)}
                    className="bg-white p-4 rounded-2xl border border-[#e5e5df] hover:border-[#5a5a40] hover:shadow-md transition-all text-left flex flex-col justify-between group cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-3xl group-hover:scale-110 transition-transform">{country.flag}</span>
                      <span className="text-[10px] font-bold bg-[#f5f5f0] text-[#5a5a40] px-2 py-0.5 rounded-full border border-[#5a5a40]/20">
                        {count} resepi
                      </span>
                    </div>

                    <div>
                      <h4 className="font-bold text-sm text-[#3a3a2a] group-hover:text-[#5a5a40] transition-colors leading-snug">
                        {country.name}
                      </h4>
                      <p className="text-[11px] text-[#8e8e8e] truncate mt-0.5">
                        {country.famousDish}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Recipes Display for Selected Country / All Countries */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-[#3a3a2a]">
              {selectedCountry === 'Semua' ? t.allIntlRecipes : `${t.recipesFromCountry.replace('{country}', selectedCountry)}`}
            </h3>
            <span className="text-xs text-[#8e8e8e] font-medium">
              {t.dishesFound.replace('{count}', String(recipesForCountry.length))}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipesForCountry.map((rawItem, idx) => {
              const item = getLocalizedRecipe(rawItem, lang);
              const isSaved = savedTitles.includes(item.title);

              return (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  key={item.id}
                  className="bg-white rounded-[28px] border border-[#e5e5df] shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden group"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-gray-100 cursor-pointer" onClick={() => setSelectedExploreRecipe(rawItem)}>
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                    
                    <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
                      <span className="bg-white/90 backdrop-blur-md text-[#3a3a2a] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm border border-[#e5e5df]">
                        {item.country}
                      </span>
                      <span className="bg-[#5a5a40]/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        {item.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <StarRatingDisplay rating={item.rating} count={item.ratingCount} />
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="cursor-pointer" onClick={() => setSelectedExploreRecipe(rawItem)}>
                      <div className="flex items-center gap-2 text-xs text-[#8e8e8e] font-medium mb-2">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#5a5a40]" /> {item.prepTime}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Flame className="w-3.5 h-3.5 text-orange-500" /> {item.calories}</span>
                        <span>•</span>
                        <span className="text-green-700 font-bold">{item.difficulty}</span>
                      </div>

                      <h3 className="text-lg font-bold text-[#3a3a2a] group-hover:text-[#5a5a40] transition-colors leading-snug">
                        {item.title}
                      </h3>

                      <p className="text-xs text-[#5c5c4e] dark:text-[#a0a090] mt-2 line-clamp-2 leading-relaxed font-normal">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#e5e5df] flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedExploreRecipe(rawItem)}
                        className="text-xs font-bold text-[#5a5a40] hover:underline cursor-pointer"
                      >
                        {t.viewHowToCook}
                      </button>

                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => onSaveToCollection(rawItem)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          isSaved 
                            ? 'bg-green-100 text-green-800 border border-green-200 cursor-default shadow-2xs' 
                            : 'bg-[#f0f0e8] text-[#5a5a40] hover:bg-[#5a5a40] hover:text-white'
                        }`}
                      >
                        {isSaved ? <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> : <Bookmark className="w-3.5 h-3.5" />}
                        {isSaved ? t.savedBtn : t.saveBtn}
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function PantryPintar({ 
  onSaveSuccess, 
  showToast, 
  presetCountry,
  lang = 'ms',
  userProfile
}: { 
  onSaveSuccess: () => void; 
  showToast: (m: string, t?: 'success'|'error') => void; 
  presetCountry?: string;
  lang?: Language;
  userProfile?: UserProfile | null;
}) {
  const t = TRANSLATIONS[lang];
  const [ingredients, setIngredients] = useState('');
  const [ingredientList, setIngredientList] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>(presetCountry || 'Itali');
  const [isLoading, setIsLoading] = useState(false);
  const [recipe, setRecipe] = useState<any>(null);
  
  useEffect(() => {
    if (presetCountry) {
      setSelectedCountry(presetCountry);
    }
  }, [presetCountry]);

  const currentCountryData = POPULAR_COUNTRIES.find(c => c.name === selectedCountry) || POPULAR_COUNTRIES[0];

  const handleAddIngredient = () => {
    if (ingredients.trim()) {
      const newItems = ingredients.split(',').map(i => i.trim()).filter(Boolean);
      setIngredientList(prev => [...new Set([...prev, ...newItems])]);
      setIngredients('');
    }
  };

  const handleGenerate = async () => {
    const allIngredients = [...ingredientList];
    if (ingredients.trim()) {
      allIngredients.push(...ingredients.split(',').map(i => i.trim()).filter(Boolean));
    }
    
    const text = allIngredients.join(', ');
    if (!text) return;
    
    setIsLoading(true);
    try {
      const generated = await generateRecipeFromPantry(text, selectedCountry, lang);
      setRecipe(generated);
    } catch (e: any) {
      showToast(e.message || 'Gagal menjana resepi', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!recipe || !userProfile?.id) {
      showToast(lang === 'en' ? 'Please sign in first to save recipes.' : 'Sila log masuk dahulu untuk menyimpan resepi.', 'error');
      return;
    }

    try {
      await saveUserRecipe(userProfile.id, {
        title: recipe.title,
        description: `${lang === 'en' ? 'Prep Time' : 'Masa'}: ${recipe.cooking_time || 'N/A'} | ${lang === 'en' ? 'Difficulty' : 'Tahap'}: ${recipe.difficulty || 'N/A'}\n\n${lang === 'en' ? 'Custom AI Recipe' : 'Resepi janaan AI khas untuk anda'} (${selectedCountry}).`,
        cuisineType: selectedCountry || 'Bujang AI',
        country: selectedCountry || 'Malaysia',
        category: 'Bujang AI',
        prepTime: recipe.cooking_time || '15 Minit',
        cost: 'RM 6.00',
        difficulty: recipe.difficulty || (lang === 'en' ? 'Easy' : 'Mudah'),
        image: recipe.image || getFoodImageUrl(recipe.image_search_query, recipe.title),
        youtubeUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(recipe.title)}`,
        ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
        instructions: Array.isArray(recipe.steps) ? recipe.steps : [],
        rating: 4.9,
        ratingCount: 1,
      });
      onSaveSuccess();
    } catch (e: any) {
      console.error('Firestore save AI recipe failed:', e);
      showToast(lang === 'en' ? 'Failed to save recipe to Firebase.' : 'Gagal menyimpan resepi ke Firebase.', 'error');
    }
  };

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8 pb-20">
        {/* Left Panel: Input */}
        <div className="w-full lg:w-1/2 bg-white p-6 md:p-8 rounded-[32px] md:rounded-[40px] shadow-sm border border-[#e5e5df] flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white shadow-md">
                <Sparkles className="h-6 w-6 text-amber-300" />
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-serif font-bold italic text-[#3a3a2a]">{t.pantryTitle}</h2>
                <p className="text-xs text-[#8e8e8e]">{t.pantrySubtitle}</p>
              </div>
            </div>
            
            <div className="flex gap-2 mb-4">
              <input 
                type="text" 
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddIngredient()}
                placeholder={t.inputPlaceholder} 
                className="flex-1 bg-[#f8f8f5] border border-[#e5e5df] rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#5a5a40]"
              />
              <button 
                onClick={handleAddIngredient}
                className="bg-[#5a5a40] text-white px-5 rounded-2xl font-bold text-sm hover:bg-[#4a4a35] transition-colors cursor-pointer"
              >
                {t.addBtn}
              </button>
            </div>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-[#5a5a40]">
                  {t.yourIngredients.replace('{count}', String(ingredientList.length))}
                </span>
                {ingredientList.length > 0 && (
                  <button 
                    onClick={() => setIngredientList([])}
                    className="text-[10px] text-red-500 font-bold hover:underline cursor-pointer"
                  >
                    {t.clearAll}
                  </button>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2 min-h-[80px] content-start">
                <AnimatePresence>
                  {ingredientList.map((ing, i) => (
                    <motion.span 
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      key={i} 
                      className="bg-[#f0f0e8] text-[#5a5a40] border border-[#e5e5df] px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2"
                    >
                      {ing}
                      <button onClick={() => setIngredientList(ingredientList.filter((_, idx) => idx !== i))}>
                        <X className="h-3 w-3 hover:text-red-500 cursor-pointer" />
                      </button>
                    </motion.span>
                  ))}
                </AnimatePresence>
                {ingredientList.length === 0 && (
                  <span className="text-sm text-gray-400 italic">{t.noIngredientsYet}</span>
                )}
              </div>
            </div>

            {/* Syor Bahan Mengikut Negara */}
            <div className="pt-3 border-t border-[#e5e5df]">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-[#5a5a40] flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#5a5a40]" />
                  {t.countryStyle}
                </label>
                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className="text-xs bg-[#f5f5f0] border border-[#e5e5df] rounded-xl px-2.5 py-1 font-bold text-[#3a3a2a] focus:outline-none cursor-pointer"
                >
                  {POPULAR_COUNTRIES.map(c => (
                    <option key={c.id} value={c.name}>{c.flag} {c.name}</option>
                  ))}
                </select>
              </div>

              <div className="bg-[#fcfcf9] p-3 rounded-2xl border border-[#e5e5df]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-[#3a3a2a] flex items-center gap-1">
                    <span>{currentCountryData?.flag}</span>
                    <span>{t.recommendedIngredients.replace('{country}', currentCountryData?.name || '')}</span>
                  </span>
                  <span className="text-[10px] text-[#8e8e8e]">{t.tapToAdd}</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                  {currentCountryData?.recommendedIngredients?.map((recIng) => {
                    const isAdded = ingredientList.includes(recIng);
                    return (
                      <button
                        key={recIng}
                        type="button"
                        onClick={() => {
                          if (!isAdded) {
                            setIngredientList(prev => [...prev, recIng]);
                          }
                        }}
                        disabled={isAdded}
                        className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer flex items-center gap-1 ${
                          isAdded
                            ? 'bg-green-100 text-green-800 border-green-200 opacity-80 cursor-default'
                            : 'bg-white text-[#5a5a40] border-[#e5e5df] hover:border-[#5a5a40] hover:bg-[#5a5a40] hover:text-white shadow-2xs'
                        }`}
                      >
                        {isAdded ? <CheckCircle2 className="w-3 h-3 text-green-600" /> : <Plus className="w-3 h-3" />}
                        {recIng}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-auto pt-4">
            <button 
              onClick={handleGenerate}
              disabled={isLoading || (!ingredients.trim() && ingredientList.length === 0)}
              className="w-full bg-[#2d2d2a] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg hover:bg-black transition-all disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
            >
              {isLoading ? (
                <span className="animate-pulse">{t.generatingAI.replace('{country}', selectedCountry)}</span>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 text-yellow-400" />
                  {t.generateAIBtn.replace('{country}', selectedCountry)}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: Result */}
        <div className="flex-1 relative min-h-[500px]">
          {recipe ? (
            <div className="bg-white rounded-[32px] md:rounded-[40px] shadow-xl border border-[#e5e5df] h-full flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-300">
              <div className="p-6 md:p-8 flex-1 overflow-y-auto">
                <div className="flex flex-col lg:flex-row justify-between items-start mb-6 gap-4">
                  <div className="flex flex-col gap-2">
                    <span className="inline-flex items-center gap-1 bg-[#f5f5f0] text-[#5a5a40] px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase border border-[#5a5a40]/20 w-max">
                      <span className="w-1.5 h-1.5 bg-[#5a5a40] rounded-full"></span>
                      {t.generatedByAI}
                    </span>
                    <h2 className="text-2xl md:text-4xl font-serif font-bold italic mt-2 text-[#3a3a2a] leading-tight">
                      {recipe.title}
                    </h2>
                  </div>
                  
                  <div className="flex gap-2 shrink-0">
                    <div className="flex flex-col items-center bg-[#fcfcf9] border border-[#e5e5df] px-4 py-2 rounded-2xl">
                      <span className="text-[10px] uppercase text-[#8e8e8e] font-bold">{t.time}</span>
                      <span className="text-sm font-bold flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {recipe.cooking_time || '-'}
                      </span>
                    </div>
                    <div className="flex flex-col items-center bg-[#fcfcf9] border border-[#e5e5df] px-4 py-2 rounded-2xl">
                      <span className="text-[10px] uppercase text-[#8e8e8e] font-bold">{t.difficulty}</span>
                      <span className={`text-sm font-bold ${String(recipe.difficulty).toLowerCase().includes('mudah') || String(recipe.difficulty).toLowerCase().includes('easy') ? 'text-green-600' : 'text-orange-500'}`}>
                        {recipe.difficulty || '-'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-[#5a5a40] font-bold border-b border-[#e5e5df] pb-2 mb-4">
                      {t.ingredientsHeading}
                    </h3>
                    <ul className="space-y-3 text-sm">
                      {recipe.ingredients.map((ing: string, i: number) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="w-1.5 h-1.5 bg-[#5a5a40] rounded-full mt-1.5 shrink-0"></div>
                          <span className="text-[#3a3a2a]">{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs uppercase tracking-widest text-[#5a5a40] font-bold border-b border-[#e5e5df] pb-2 mb-4">
                      {t.stepsHeading}
                    </h3>
                    <ol className="space-y-4 text-sm">
                      {recipe.steps.map((step: string, i: number) => (
                        <li key={i} className="flex gap-3 items-start">
                          <span className="font-serif italic font-bold text-[#5a5a40] text-lg leading-none mt-0.5 shrink-0 w-6">
                            {String(i + 1).padStart(2, '0')}.
                          </span>
                          <p className="text-[#3a3a2a]">{step}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
              
              <div className="p-6 md:p-8 bg-[#fcfcf9] border-t border-[#e5e5df] flex flex-col md:flex-row justify-between items-center gap-4 shrink-0">
                <p className="text-xs text-[#8e8e8e] italic text-center md:text-left">
                  {t.saveToCollectionNote}
                </p>
                <button 
                  onClick={handleSave}
                  className="w-full md:w-auto bg-[#5a5a40] text-white px-8 py-3.5 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-md hover:bg-[#4a4a35] active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 text-amber-300" />
                  {t.saveToListBtn}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white/50 border border-[#e5e5df] border-dashed rounded-[32px] md:rounded-[40px] h-full flex flex-col items-center justify-center p-8 text-center">
              <ChefHat className="w-16 h-16 text-[#e5e5df] mb-4" />
              <h3 className="text-[#5a5a40] font-bold text-lg mb-2">{t.pantryReadyTitle}</h3>
              <p className="text-[#8e8e8e] text-sm max-w-sm">
                {t.pantryReadySub}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FullPageAuthScreen({
  onLoginSuccess,
  onGuestLogin,
  showToast,
  lang,
  setLang
}: {
  onLoginSuccess: (user: UserProfile) => void;
  onGuestLogin: () => void;
  showToast: (m: string, t?: 'success' | 'error') => void;
  lang: Language;
  setLang: (l: Language) => void;
}) {
  const [loading, setLoading] = useState(false);
  const t = TRANSLATIONS[lang];

  const handleGoogleSignInClick = async () => {
    setLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      onLoginSuccess({
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
        email: fbUser.email || '',
        avatar: fbUser.photoURL || undefined,
      });
      showToast(
        lang === 'en'
          ? 'Signed in successfully with Google!'
          : 'Berjaya log masuk dengan Akaun Google!',
        'success'
      );
    } catch (e: any) {
      console.error('Firebase Google Sign-In error:', e);
      showToast(
        lang === 'en'
          ? 'Google Sign-In was cancelled or failed. Please try again.'
          : 'Log masuk Google dibatalkan atau gagal. Sila cuba lagi.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f5f5f0] flex flex-col font-sans text-[#2d2d2a] overflow-y-auto relative">
      {/* Header */}
      <header className="h-20 flex items-center px-6 md:px-12 border-b border-[#e5e5df] justify-between bg-white shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-[#5a5a40] rounded-xl flex items-center justify-center text-white shadow-sm">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-serif font-bold italic text-[#3a3a2a] leading-none">{t.appTitle}</h1>
            <p className="text-[10px] text-[#8e8e8e] mt-0.5">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Language Toggle */}
        <div className="flex items-center shrink-0 bg-[#f0f0e8] p-1 rounded-full border border-[#e5e5df] text-xs font-bold shadow-2xs">
          <button
            onClick={() => setLang('ms')}
            className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${
              lang === 'ms'
                ? 'bg-[#5a5a40] text-white shadow-xs'
                : 'text-[#8e8e8e] hover:text-[#5a5a40]'
            }`}
          >
            <span className="hidden sm:inline">🇲🇾</span>
            <span>BM</span>
          </button>
          <button
            onClick={() => setLang('en')}
            className={`px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${
              lang === 'en'
                ? 'bg-[#5a5a40] text-white shadow-xs'
                : 'text-[#8e8e8e] hover:text-[#5a5a40]'
            }`}
          >
            <span className="hidden sm:inline">🇬🇧</span>
            <span>EN</span>
          </button>
        </div>
      </header>

      {/* Hero Body */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 max-w-4xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] p-8 md:p-12 border border-[#e5e5df] shadow-xl w-full text-center space-y-8 relative overflow-hidden"
        >
          <div className="w-20 h-20 bg-[#5a5a40] rounded-3xl flex items-center justify-center text-white mx-auto shadow-lg">
            <ChefHat className="w-10 h-10" />
          </div>

          <div className="max-w-lg mx-auto space-y-3">
            <h2 className="text-3xl md:text-4xl font-serif font-bold italic text-[#3a3a2a]">
              {t.loginTitle}
            </h2>
            <p className="text-sm md:text-base text-[#8e8e8e] leading-relaxed">
              {lang === 'en' 
                ? 'Sign in with your Google account to explore recipes from 50 countries, generate AI recipes, and save your favorites securely with Firebase.' 
                : 'Sila log masuk dengan akaun Google anda untuk menerokai resepi 50 negara, jana resepi AI, dan simpan resepi kegemaran anda secara selamat dengan Firebase.'}
            </p>
          </div>

          <div className="max-w-sm mx-auto space-y-4">
            <button
              onClick={handleGoogleSignInClick}
              disabled={loading}
              className="w-full bg-[#5a5a40] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-md hover:bg-[#4a4a35] active:scale-95 transition-all text-base cursor-pointer disabled:opacity-60"
            >
              <svg className="w-6 h-6 bg-white rounded-full p-0.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>{loading ? (lang === 'en' ? 'Signing in...' : 'Menyambungkan...') : t.loginGoogle}</span>
            </button>

            <div className="flex items-center gap-3 text-xs text-[#8e8e8e]">
              <span className="h-px flex-1 bg-[#e5e5df]" />
              {t.or}
              <span className="h-px flex-1 bg-[#e5e5df]" />
            </div>

            <button
              onClick={onGuestLogin}
              disabled={loading}
              className="w-full bg-white border border-[#5a5a40] text-[#5a5a40] py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-[#f8f8f5] active:scale-95 transition-all text-base cursor-pointer disabled:opacity-60"
            >
              <UserIcon className="w-5 h-5" />
              <span>{t.loginGuest}</span>
            </button>
            <p className="text-xs text-[#6e6e62]">{t.loginGuestNote}</p>
          </div>

          <div className="pt-6 border-t border-[#e5e5df] flex flex-wrap justify-center gap-2 text-xs font-medium text-[#5a5a40]">
            <span className="bg-[#f0f0e8] px-3 py-1.5 rounded-full border border-[#e5e5df]">🇲🇾 Nasi Lemak</span>
            <span className="bg-[#f0f0e8] px-3 py-1.5 rounded-full border border-[#e5e5df]">🇹🇭 Tom Yum Kung</span>
            <span className="bg-[#f0f0e8] px-3 py-1.5 rounded-full border border-[#e5e5df]">🇮🇹 Spaghetti Carbonara</span>
            <span className="bg-[#f0f0e8] px-3 py-1.5 rounded-full border border-[#e5e5df]">🇬🇧 Fish and Chips</span>
            <span className="bg-[#f0f0e8] px-3 py-1.5 rounded-full border border-[#e5e5df]">🇰🇷 Tteokbokki</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('pantry_lang');
    return (saved === 'en' || saved === 'ms') ? saved : 'ms';
  });

  const [activeTab, setActiveTab] = useState<'explore' | 'country' | 'pantry' | 'list'>('explore');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toast, setToast] = useState<{ message: string, type: 'success' | 'error', actionLabel?: string, onAction?: () => void } | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [savedTitles, setSavedTitles] = useState<string[]>([]);
  const [selectedAIGeneratorCountry, setSelectedAIGeneratorCountry] = useState<string>('');

  useAndroidBack(!!userProfile && activeTab !== 'explore', () => setActiveTab('explore'));
  useAndroidBack(isAuthOpen, () => setIsAuthOpen(false));

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    localStorage.setItem('pantry_lang', lang);
  }, [lang]);

  useEffect(() => {
    wakeServer();
  }, []);

  useEffect(() => {
    // Clear legacy demo session key
    try {
      localStorage.removeItem('pantry_user_demo');
    } catch (_) {}

    const unsubscribe = subscribeToAuth((fbUser) => {
      if (fbUser) {
        setGuestSession(false);
        const profile: UserProfile = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Google User',
          email: fbUser.email || '',
          avatar: fbUser.photoURL || undefined,
        };
        setUserProfile(profile);
        setAuthReady(true);
        // Sync profile in background so initial app screen renders immediately
        void syncUserProfile(fbUser).catch((err) => {
          console.error('Failed to sync user profile to Firestore:', err);
        });
      } else {
        setUserProfile(isGuestSession() ? GUEST_PROFILE : null);
        setSavedTitles([]);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchSavedTitles = async () => {
    if (!authReady || !userProfile?.id) {
      setSavedTitles([]);
      return;
    }
    try {
      const items = await fetchUserSavedRecipes(userProfile.id);
      setSavedTitles(items.map((d: any) => d.title).filter(Boolean));
    } catch (e) {
      console.error('Failed to load saved titles from Firestore:', e);
    }
  };

  useEffect(() => {
    if (authReady && userProfile?.id) {
      fetchSavedTitles();
    }
  }, [authReady, userProfile?.id, refreshTrigger]);

  const showToast = (
    message: string, 
    type: 'success' | 'error' = 'success',
    actionLabel?: string,
    onAction?: () => void
  ) => {
    setToast({ message, type, actionLabel, onAction });
    setTimeout(() => setToast(null), 4000);
  };

  const handleGuestLogin = () => {
    setGuestSession(true);
    setUserProfile(GUEST_PROFILE);
  };

  const handleLogout = async () => {
    setGuestSession(false);
    await signOutFirebase();
    setUserProfile(null);
    setSavedTitles([]);
    showToast(t.loggedOut);
  };

  const handleSaveExploreRecipe = async (exploreRecipe: ExploreRecipe) => {
    if (!userProfile?.id) {
      showToast(lang === 'en' ? 'Please sign in first.' : 'Sila log masuk dahulu.', 'error');
      return;
    }

    if (savedTitles.includes(exploreRecipe.title)) {
      showToast(t.savedToast.replace('{title}', exploreRecipe.title));
      return;
    }

    try {
      await saveUserRecipe(userProfile.id, {
        title: exploreRecipe.title,
        description: `${exploreRecipe.description}\n\nMasa: ${exploreRecipe.prepTime} | Kos: ${exploreRecipe.cost}`,
        cuisineType: `${exploreRecipe.category} • ${exploreRecipe.country}`,
        country: exploreRecipe.country,
        category: exploreRecipe.category,
        prepTime: exploreRecipe.prepTime,
        cost: exploreRecipe.cost,
        difficulty: exploreRecipe.difficulty,
        image: exploreRecipe.image,
        youtubeUrl: exploreRecipe.youtubeUrl,
        ingredients: exploreRecipe.ingredients,
        instructions: exploreRecipe.instructions,
        rating: exploreRecipe.rating,
        ratingCount: exploreRecipe.ratingCount,
      });

      const successMsg = t.savedToast.replace('{title}', exploreRecipe.title);
      showToast(
        successMsg, 
        'success', 
        lang === 'en' ? 'View Saved' : 'Lihat Resepi Tersimpan',
        () => setActiveTab('list')
      );

      setSavedTitles(prev => [...new Set([...prev, exploreRecipe.title])]);
      setRefreshTrigger(prev => prev + 1);
    } catch (e) {
      console.error('Firestore save explore recipe error:', e);
      showToast(lang === 'en' ? 'Failed to save recipe.' : 'Gagal menyimpan resepi.', 'error');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-[#f5f5f0] flex items-center justify-center font-sans text-[#5a5a40]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-[#5a5a40] rounded-2xl flex items-center justify-center text-white animate-pulse shadow-md">
            <ChefHat className="w-6 h-6" />
          </div>
          <p className="text-sm font-medium">{lang === 'en' ? 'Loading Pantry Pintar...' : 'Memuatkan Pantry Pintar...'}</p>
        </div>
      </div>
    );
  }

  const isGuest = userProfile?.id === GUEST_UID;

  if (!userProfile) {
    return (
      <FullPageAuthScreen 
        onLoginSuccess={(user) => setUserProfile(user)}
        onGuestLogin={handleGuestLogin}
        showToast={showToast}
        lang={lang}
        setLang={setLang}
      />
    );
  }

  return (
    <div className="h-screen w-full bg-[#f5f5f0] flex flex-col font-sans overflow-hidden text-[#2d2d2a]">
      {/* Header */}
      <header className="h-20 flex items-center px-4 md:px-10 border-b border-[#e5e5df] justify-between bg-white shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-10 h-10 shrink-0 bg-[#5a5a40] rounded-xl flex items-center justify-center text-white shadow-sm">
            <ChefHat className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-serif font-bold italic text-[#3a3a2a] leading-none">{t.appTitle}</h1>
            <p className="text-[10px] text-[#8e8e8e] mt-0.5 hidden sm:block">{t.appSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          {/* English / Malay Language Toggle */}
          <div className="flex items-center shrink-0 bg-[#f0f0e8] p-1 rounded-full border border-[#e5e5df] text-xs font-bold shadow-2xs">
            <button
              onClick={() => setLang('ms')}
              className={`px-2.5 sm:px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${
                lang === 'ms'
                  ? 'bg-[#5a5a40] text-white shadow-xs'
                  : 'text-[#8e8e8e] hover:text-[#5a5a40]'
              }`}
            >
              <span className="hidden sm:inline">🇲🇾</span>
              <span>BM</span>
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 sm:px-3 py-1 rounded-full transition-all flex items-center gap-1 cursor-pointer ${
                lang === 'en'
                  ? 'bg-[#5a5a40] text-white shadow-xs'
                  : 'text-[#8e8e8e] hover:text-[#5a5a40]'
              }`}
            >
              <span className="hidden sm:inline">🇬🇧</span>
              <span>EN</span>
            </button>
          </div>

          {userProfile ? (
            <div className="flex items-center gap-2 sm:gap-3 bg-[#f8f8f5] px-2.5 sm:px-4 py-1.5 rounded-full border border-[#e5e5df]">
              {userProfile.avatar ? (
                <img src={userProfile.avatar} alt="Avatar" className="w-7 h-7 rounded-full object-cover" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-[#5a5a40] text-white flex items-center justify-center font-bold text-xs">
                  {(isGuest ? t.guestName : userProfile.name).charAt(0).toUpperCase()}
                </div>
              )}
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-[#3a3a2a] leading-none">{isGuest ? t.guestName : userProfile.name}</p>
                <p className="text-[10px] text-[#8e8e8e]">{isGuest ? t.guestStatus : userProfile.email}</p>
              </div>
              <button 
                onClick={handleLogout}
                title="Log Keluar"
                className="text-[#8e8e8e] hover:text-red-600 transition-colors ml-1 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthOpen(true)}
              className="bg-white border border-[#e5e5df] text-[#3a3a2a] px-3.5 py-2 rounded-full font-bold text-xs md:text-sm flex items-center gap-2 shadow-sm hover:bg-[#f8f8f5] transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span className="hidden sm:inline">{t.loginGoogle}</span>
            </button>
          )}

          <button 
            onClick={() => setActiveTab('pantry')}
            className="bg-[#5a5a40] text-white px-3 md:px-5 py-2 rounded-full font-medium text-xs md:text-sm shadow-md hover:bg-[#4a4a35] transition-colors hidden sm:flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.generateRecipeBtn}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activeTab === 'explore' ? (
            <motion.div
              key="explore"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <ExploreView 
                onSaveToCollection={handleSaveExploreRecipe} 
                savedTitles={savedTitles}
                showToast={showToast}
                onNavigateToSaved={() => setActiveTab('list')}
                lang={lang}
              />
            </motion.div>
          ) : activeTab === 'country' ? (
            <motion.div
              key="country"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <CountryView 
                onSaveToCollection={handleSaveExploreRecipe}
                savedTitles={savedTitles}
                showToast={showToast}
                onOpenAIGenerator={(cName) => {
                  setSelectedAIGeneratorCountry(cName);
                  setActiveTab('pantry');
                }}
                lang={lang}
              />
            </motion.div>
          ) : activeTab === 'pantry' ? (
            <motion.div
              key="pantry"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <PantryPintar 
                onSaveSuccess={() => {
                  showToast(lang === 'en' ? 'Recipe saved successfully!' : 'Resepi berjaya disimpan!');
                  fetchSavedTitles();
                  setRefreshTrigger(prev => prev + 1);
                  setActiveTab('list');
                }}
                showToast={showToast}
                presetCountry={selectedAIGeneratorCountry}
                lang={lang}
                userProfile={userProfile}
              />
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="h-full"
            >
              <RecipeList 
                refreshTrigger={refreshTrigger} 
                onRefresh={() => setRefreshTrigger(prev => prev + 1)} 
                showToast={showToast}
                onRecipeDeleted={fetchSavedTitles}
                lang={lang}
                userProfile={userProfile}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="h-16 bg-white border-t border-[#e5e5df] flex items-center justify-around md:justify-center md:gap-8 shrink-0 px-2 z-10 relative">
        <button 
          onClick={() => setActiveTab('explore')}
          className={`flex flex-1 md:flex-none flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-[11px] sm:text-xs md:text-sm h-full px-1 sm:px-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'explore' ? 'text-[#5a5a40] border-[#5a5a40]' : 'text-[#8e8e8e] border-transparent hover:text-[#5a5a40]'
          }`}
        >
          <Compass className="h-5 w-5" />
          <span>{t.tabExplore}</span>
        </button>

        <button 
          onClick={() => setActiveTab('country')}
          className={`flex flex-1 md:flex-none flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-[11px] sm:text-xs md:text-sm h-full px-1 sm:px-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'country' ? 'text-[#5a5a40] border-[#5a5a40]' : 'text-[#8e8e8e] border-transparent hover:text-[#5a5a40]'
          }`}
        >
          <Globe className="h-5 w-5" />
          <span>{t.tabCountry}</span>
        </button>

        <button 
          onClick={() => setActiveTab('pantry')}
          className={`flex flex-1 md:flex-none flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-[11px] sm:text-xs md:text-sm h-full px-1 sm:px-3 border-b-2 transition-colors cursor-pointer ${
            activeTab === 'pantry' ? 'text-[#5a5a40] border-[#5a5a40]' : 'text-[#8e8e8e] border-transparent hover:text-[#5a5a40]'
          }`}
        >
          <Sparkles className="h-5 w-5 text-amber-500" />
          <span className="sm:hidden">{t.tabPantryShort}</span>
          <span className="hidden sm:inline">{t.tabPantry}</span>
        </button>

        <button 
          onClick={() => setActiveTab('list')}
          className={`flex flex-1 md:flex-none flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 font-bold text-[11px] sm:text-xs md:text-sm h-full px-1 sm:px-3 border-b-2 transition-colors cursor-pointer relative ${
            activeTab === 'list' ? 'text-[#5a5a40] border-[#5a5a40]' : 'text-[#8e8e8e] border-transparent hover:text-[#5a5a40]'
          }`}
        >
          <div className="relative">
            <BookOpen className="h-5 w-5" />
            {savedTitles.length > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-amber-500 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {savedTitles.length}
              </span>
            )}
          </div>
          <span className="sm:hidden">{t.tabSavedShort}</span>
          <span className="hidden sm:inline">{t.tabSaved}</span>
        </button>
      </nav>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onLoginSuccess={(user) => setUserProfile(user)}
        showToast={showToast}
        lang={lang}
      />

      {/* Toast Notification with optional Action button */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className={`fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 z-50 text-white font-medium text-sm ${
              toast.type === 'success' ? 'bg-[#5a5a40]' : 'bg-red-500'
            }`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-amber-300" /> : null}
            <span>{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                onClick={() => {
                  toast.onAction?.();
                  setToast(null);
                }}
                className="ml-2 bg-amber-400 text-amber-950 hover:bg-amber-300 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                {toast.actionLabel} →
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
