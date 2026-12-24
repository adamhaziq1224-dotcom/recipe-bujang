import { useMemo, useState } from 'react';
import { BookOpen, Info, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import type { SavedRecipe } from '../firebase';
import { useAndroidBack } from '../native/backButton';
import { fill, Language, TRANSLATIONS } from '../utils/translations';
import { Dialog } from './Dialog';
import { RecipeDetail } from './RecipeDetail';
import { RecipeImage } from './RecipeImage';

interface Props {
  saved: SavedRecipe[];
  status: 'loading' | 'ready' | 'error';
  offline: boolean;
  recipes: StoredRecipe[];
  lang: Language;
  onRefresh: () => void;
  onDelete: (id: string) => Promise<boolean>;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export function SavedView({ saved, status, offline, recipes, lang, onRefresh, onDelete, showToast }: Props) {
  const t = TRANSLATIONS[lang];
  const [openId, setOpenId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<{ id: string; title: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useAndroidBack(!!openId, () => setOpenId(null));

  const byId = useMemo(() => new Map(recipes.map((r) => [r.id, r])), [recipes]);
  const open = saved.find((s) => s.id === openId);
  const titleOf = (s: SavedRecipe) => byId.get(s.id)?.name[lang] ?? s.title;

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    const done = await onDelete(deleting.id);
    setBusy(false);
    setDeleting(null);
    if (done) setOpenId(null);
  };

  return (
    <>
      {open ? (
        <RecipeDetail recipe={byId.get(open.id) ?? open} lang={lang} saved onBack={() => setOpenId(null)} onDelete={() => setDeleting({ id: open.id, title: titleOf(open) })} showToast={showToast} />
      ) : (
        <div className="h-full overflow-y-auto p-4 md:p-8">
          <div className="max-w-5xl mx-auto space-y-6 pb-24">
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="text-3xl font-serif font-bold italic text-[#3a3a2a]">{t.savedRecipesTitle}</h2>
                <p className="text-[#5c5c4e] mt-2">{t.savedRecipesSubtitle}</p>
              </div>
              <button type="button" onClick={onRefresh} aria-label={t.refresh} className="p-3 bg-white rounded-full text-[#5a5a40] border border-[#e5e5df] cursor-pointer"><RefreshCw className="w-5 h-5" aria-hidden /></button>
            </div>
            {offline && <p className="flex gap-2 text-sm bg-amber-50 text-amber-950 border border-amber-200 rounded-2xl p-4" role="status"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {t.savedOfflineCopy}</p>}
            {status === 'loading' ? (
              <div className="flex justify-center p-12"><div className="w-8 h-8 border-4 border-[#5a5a40] border-t-transparent rounded-full animate-spin" /></div>
            ) : status === 'error' ? (
              <div className="bg-red-50 text-red-800 p-6 rounded-2xl border border-red-200 text-center space-y-3" role="alert">
                <p className="font-bold">{t.savedLoadFailed}</p>
                <button type="button" onClick={onRefresh} className="underline font-bold py-2 cursor-pointer">{t.retry}</button>
              </div>
            ) : saved.length === 0 ? (
              <div className="bg-white p-12 rounded-[28px] border border-[#e5e5df] text-center">
                <BookOpen className="w-12 h-12 text-[#8a7f6d] mx-auto mb-4" aria-hidden />
                <h3 className="text-[#3a3a2a] font-bold text-lg">{t.noSavedRecipesTitle}</h3>
                <p className="text-[#5c5c4e] mt-2 text-sm">{t.noSavedRecipesSub}</p>
              </div>
            ) : (
              <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {saved.map((s) => {
                  const app = byId.get(s.id);
                  const country = app && getCountry(app.country);
                  const ingredients = app ? app.ingredients[lang].length : s.ingredients?.length ?? 0;
                  const steps = app ? app.steps[lang].length : s.instructions?.length ?? 0;
                  return (
                    <li key={s.id} className="bg-white rounded-3xl border border-[#e5e5df] overflow-hidden flex">
                      <button type="button" onClick={() => setOpenId(s.id)} className="flex-1 min-w-0 flex text-left cursor-pointer">
                        {app && <RecipeImage src={app.image?.src} alt={titleOf(s)} t={t} className="w-28 shrink-0" />}
                        <span className="p-4 min-w-0">
                          <span className="text-xs font-bold text-[#5a5a40] flex items-center gap-1">
                            {app ? <>{country?.flag} {country?.name[lang]}</> : s.category === 'Bujang AI' && <><Sparkles className="w-3.5 h-3.5" aria-hidden /> {t.aiTag}</>}
                          </span>
                          <span className="block font-bold text-[#3a3a2a] mt-1 leading-snug">{titleOf(s)}</span>
                          <span className="block text-xs text-[#6e6e62] mt-1.5">{fill(t.ingredientsCount, { count: ingredients })} · {fill(t.stepsCount, { count: steps })}</span>
                        </span>
                      </button>
                      <button type="button" onClick={() => setDeleting({ id: s.id, title: titleOf(s) })} aria-label={`${t.deleteBtn}: ${titleOf(s)}`} className="p-4 text-red-700 self-start cursor-pointer"><Trash2 className="w-4 h-4" aria-hidden /></button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
      {deleting && (
        <Dialog title={t.deleteTitle} closeLabel={t.close} onClose={() => !busy && setDeleting(null)}>
          <p className="text-[#3a3a2a] leading-relaxed mb-6">{fill(t.deleteConfirm, { title: deleting.title })}</p>
          <div className="flex gap-3">
            <button type="button" disabled={busy} onClick={() => setDeleting(null)} className="flex-1 py-3 rounded-2xl bg-[#f0f0e8] font-bold cursor-pointer">{t.cancel}</button>
            <button type="button" disabled={busy} onClick={confirmDelete} className="flex-1 py-3 rounded-2xl bg-red-700 text-white font-bold cursor-pointer disabled:opacity-60">{t.deleteBtn}</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
