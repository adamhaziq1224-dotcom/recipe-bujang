import { Bookmark, CheckCircle2, Clock, Users } from 'lucide-react';
import { getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { fill, formatMinutes, Language, TRANSLATIONS } from '../utils/translations';
import { RecipeImage } from './RecipeImage';

interface Props {
  recipe: StoredRecipe;
  lang: Language;
  saved: boolean;
  onOpen: () => void;
  onSave: () => void;
}

export function RecipeCard({ recipe, lang, saved, onOpen, onSave }: Props) {
  const t = TRANSLATIONS[lang];
  const country = getCountry(recipe.country);
  return (
    <article className="recipe-card bg-white rounded-[28px] border border-[#e5e5df] shadow-sm flex flex-col overflow-hidden">
      <button type="button" onClick={onOpen} className="text-left flex-1 flex flex-col cursor-pointer">
        <span className="relative block w-full">
          <RecipeImage src={recipe.image?.src} alt={recipe.name[lang]} t={t} className="h-48 w-full" />
          <span className="absolute top-3 left-3 right-3 flex gap-1.5 flex-wrap text-[11px] font-bold">
            <span className="bg-white/95 text-[#3a3a2a] px-3 py-1 rounded-full border border-[#e5e5df]">
              {country?.flag} {t.cuisine[recipe.cuisine] ?? country?.name[lang]}
            </span>
            <span className="bg-[#5a5a40] text-white px-3 py-1 rounded-full">{t.category[recipe.category]}</span>
          </span>
        </span>
        <span className="p-5 flex-1 flex flex-col">
          <span className="flex items-center gap-x-3 gap-y-1 flex-wrap text-xs text-[#6e6e62] font-medium mb-2">
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" aria-hidden /> {formatMinutes(recipe.prepMin + recipe.cookMin, t)}</span>
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" aria-hidden /> {fill(t.servings, { count: recipe.servings })}</span>
            <span className="text-green-800 font-bold">{t.difficulty[recipe.difficulty]}</span>
          </span>
          <span className="text-lg font-bold text-[#3a3a2a] leading-snug">{recipe.name[lang]}</span>
          <span className="text-sm text-[#5c5c4e] mt-1.5 line-clamp-2 leading-relaxed">{recipe.about[lang]}</span>
        </span>
      </button>
      <div className="mx-5 mb-4 pt-3 border-t border-[#e5e5df] flex items-center justify-between gap-2">
        <button type="button" onClick={onOpen} className="py-2 text-sm font-bold text-[#5a5a40] hover:underline cursor-pointer">
          {t.viewHowToCook}
        </button>
        <button
          type="button"
          onClick={onSave}
          aria-pressed={saved}
          className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-1.5 cursor-pointer ${
            saved ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-[#f0f0e8] text-[#5a5a40] hover:bg-[#5a5a40] hover:text-white'
          }`}
        >
          {saved ? <CheckCircle2 className="w-4 h-4" aria-hidden /> : <Bookmark className="w-4 h-4" aria-hidden />}
          {saved ? t.savedBtn : t.saveBtn}
        </button>
      </div>
    </article>
  );
}
