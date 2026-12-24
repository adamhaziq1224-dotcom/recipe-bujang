import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, CheckCircle2, ChefHat, Clock, ExternalLink, Info, Star, Trash2, Users, Utensils, Video } from 'lucide-react';
import { getCountry } from '../data/countries';
import { getPreference, setPreference } from '../data/db';
import type { Recipe } from '../data/types';
import { auth, saveUserRating, SavedRecipe } from '../firebase';
import { fill, formatMinutes, Language, TRANSLATIONS } from '../utils/translations';
import { RecipeImage } from './RecipeImage';

interface Props {
  /** A recipe from the app, or one saved in a single language (AI recipes and old saves). */
  recipe: Recipe | SavedRecipe;
  lang: Language;
  saved: boolean;
  onBack: () => void;
  onSave?: () => void;
  onDelete?: () => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export const isAppRecipe = (r: Recipe | SavedRecipe): r is Recipe => 'steps' in r && 'name' in r;

/** Star ratings used to be stored under the recipe title in localStorage. */
function oldRating(title: string): number {
  try {
    return Number(JSON.parse(localStorage.getItem('pantry_user_ratings') || '{}')[title]) || 0;
  } catch {
    return 0;
  }
}

function RatingRow({ id, title, lang, showToast }: { id: string; title: string; lang: Language; showToast: Props['showToast'] }) {
  const t = TRANSLATIONS[lang];
  const [stars, setStars] = useState(0);

  useEffect(() => {
    let active = true;
    getPreference<Record<string, number>>('ratings', {}).then((all) => active && setStars(all[id] ?? oldRating(title)), () => {});
    return () => { active = false; };
  }, [id, title]);

  const rate = async (value: number) => {
    setStars(value);
    showToast(fill(t.ratingToast, { stars: value }));
    const all = await getPreference<Record<string, number>>('ratings', {});
    await setPreference('ratings', { ...all, [id]: value });
    if (auth.currentUser) saveUserRating(auth.currentUser.uid, title, value).catch((e) => console.warn('Rating not synced:', e));
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <span className="text-sm font-bold text-[#3a3a2a]">{t.yourRating}</span>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => rate(value)} aria-label={fill(t.rateStar, { count: value })} aria-pressed={stars === value} className="p-2 cursor-pointer">
            <Star className={`w-6 h-6 ${value <= stars ? 'fill-amber-400 text-amber-500' : 'text-gray-400'}`} aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}

export function RecipeDetail({ recipe, lang, saved, onBack, onSave, onDelete, showToast }: Props) {
  const t = TRANSLATIONS[lang];
  const app = isAppRecipe(recipe) ? recipe : null;
  const plain = app ? null : (recipe as SavedRecipe);
  const title = app ? app.name[lang] : plain!.title;
  const about = app ? app.about[lang] : plain!.description;
  const ingredients = app ? app.ingredients[lang] : plain!.ingredients ?? [];
  const steps = app ? app.steps[lang] : plain!.instructions ?? [];
  const country = app ? getCountry(app.country) : undefined;
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${lang === 'ms' ? 'resepi' : 'recipe'} ${title.replace(/\(.*?\)/g, '')}`)}`;

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <article className="max-w-4xl mx-auto bg-white rounded-[32px] shadow-sm border border-[#e5e5df] overflow-hidden mb-20">
        <div className="relative">
          {app && <RecipeImage src={app.image?.src} alt={title} t={t} className="h-60 md:h-96 w-full" />}
          <button type="button" onClick={onBack} className={`${app ? 'absolute top-4 left-4' : 'm-5 mb-0'} bg-white px-4 py-2.5 rounded-full flex items-center gap-2 text-[#3a3a2a] font-bold text-sm shadow-md border border-[#e5e5df] cursor-pointer`}>
            <ArrowLeft className="w-4 h-4" aria-hidden /> {t.backBtn}
          </button>
        </div>
        {app?.image && (
          <p className="px-6 md:px-12 pt-3 text-xs text-[#6e6e62]">
            <a href={app.image.page} target="_blank" rel="noopener noreferrer" className="underline">
              {fill(t.photoBy, { author: app.image.author, licence: app.image.licence })}
            </a>
          </p>
        )}

        <div className="p-6 md:p-12 space-y-7">
          <header className="space-y-3">
            {app && (
              <p className="text-sm font-bold text-[#5a5a40]">
                {country?.flag} {country?.name[lang]} · {t.cuisine[app.cuisine] ? `${t.cuisine[app.cuisine]} · ` : ''}{t.category[app.category]}
              </p>
            )}
            <h2 className="text-3xl md:text-5xl font-serif font-bold italic text-[#3a3a2a] leading-tight">{title}</h2>
            {about && <p className="text-base md:text-lg text-[#5a5a40] whitespace-pre-wrap leading-relaxed">{about}</p>}
            {plain && (
              <p className="flex gap-2 text-sm text-[#5c5c4e] bg-[#f5f5f0] rounded-2xl p-4">
                <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {t.savedOtherLanguage}
              </p>
            )}
          </header>

          {app && (
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 border-y border-[#e5e5df] py-5">
              {[
                [Clock, t.prepTime, formatMinutes(app.prepMin, t)],
                [Clock, t.cookTime, formatMinutes(app.cookMin, t)],
                [Users, t.servingsLabel, String(app.servings)],
                [ChefHat, t.difficultyLabel, t.difficulty[app.difficulty]],
              ].map(([Icon, label, value]: any) => (
                <div key={label}>
                  <dt className="text-xs text-[#6e6e62] flex items-center gap-1.5"><Icon className="w-3.5 h-3.5" aria-hidden /> {label}</dt>
                  <dd className="font-bold text-[#3a3a2a] mt-0.5">{value}</dd>
                </div>
              ))}
              <div className="col-span-2 md:col-span-4">
                <dt className="text-xs text-[#6e6e62]">{t.origin}</dt>
                <dd className="font-bold text-[#3a3a2a] mt-0.5">{app.origin[lang]}</dd>
              </div>
            </dl>
          )}

          <div className="flex flex-wrap gap-3">
            {onSave && (
              <button type="button" onClick={onSave} aria-pressed={saved} className={`px-5 py-3 rounded-full font-bold text-sm flex items-center gap-2 cursor-pointer ${saved ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-[#5a5a40] text-white'}`}>
                {saved ? <CheckCircle2 className="w-4 h-4" aria-hidden /> : <Bookmark className="w-4 h-4" aria-hidden />}
                {saved ? t.savedInCollectionBtn : t.saveToListBtn}
              </button>
            )}
            {onDelete && (
              <button type="button" onClick={onDelete} className="px-5 py-3 bg-red-50 text-red-700 border border-red-200 rounded-full font-bold text-sm flex items-center gap-2 cursor-pointer">
                <Trash2 className="w-4 h-4" aria-hidden /> {t.deleteBtn}
              </button>
            )}
            <a href={video} target="_blank" rel="noopener noreferrer" className="px-5 py-3 rounded-full font-bold text-sm flex items-center gap-2 border border-[#e5e5df] text-[#3a3a2a]">
              <Video className="w-4 h-4 text-red-600" aria-hidden /> {t.videoTutorial} <ExternalLink className="w-3.5 h-3.5" aria-hidden />
            </a>
          </div>

          <div className="grid md:grid-cols-[2fr_3fr] gap-10">
            <section>
              <h3 className="text-xl font-serif font-bold italic text-[#3a3a2a] mb-4 flex items-center gap-2"><Utensils className="w-5 h-5" aria-hidden /> {t.ingredientsHeading}</h3>
              {ingredients.length === 0 && <p className="text-[#6e6e62]">{t.noIngredients}</p>}
              <ul className="divide-y divide-[#eeeee7]">
                {ingredients.map((line, i) => <li key={i} className="py-2.5 text-[15px] text-[#3a3a2a] leading-relaxed">{line}</li>)}
              </ul>
              {app && (
                <div className="mt-5 text-sm bg-[#f5f5f0] rounded-2xl p-4 space-y-1.5">
                  <p className="text-[#3a3a2a]">
                    {app.contains.length ? <><strong>{t.containsLabel}:</strong> {app.contains.map((c) => t.allergen[c]).join(', ')}</> : t.containsNone}
                  </p>
                  <p className="text-[#5c5c4e] text-xs leading-relaxed">{t.allergenNote}</p>
                </div>
              )}
            </section>
            <section>
              <h3 className="text-xl font-serif font-bold italic text-[#3a3a2a] mb-4 flex items-center gap-2"><ChefHat className="w-5 h-5" aria-hidden /> {t.stepsHeading}</h3>
              {steps.length === 0 && <p className="text-[#6e6e62]">{t.noSteps}</p>}
              <ol className="space-y-5">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <span className="font-serif italic font-bold text-[#5a5a40] text-2xl leading-none w-7 shrink-0">{i + 1}</span>
                    <p className="text-[#3a3a2a] text-[15px] md:text-base leading-relaxed">{step}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          {app && <RatingRow id={app.id} title={app.name.ms} lang={lang} showToast={showToast} />}

          {app && (
            <footer className="border-t border-[#e5e5df] pt-5 text-sm text-[#5c5c4e] space-y-1">
              <p><strong>{t.sourceHeading}:</strong> {app.source.type === 'original' ? t.sourceOriginal : fill(t.sourceWikibooks, { licence: app.source.licence ?? 'CC BY-SA 4.0' })}</p>
              {app.source.reference && <a href={app.source.reference} target="_blank" rel="noopener noreferrer" className="underline inline-block py-1">{t.sourceReference}</a>}
            </footer>
          )}
        </div>
      </article>
    </div>
  );
}
