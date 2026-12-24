import { ReactNode, useEffect, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, Clock, Users } from 'lucide-react';
import { useApp } from '../appContext';
import type { StoredRecipe } from '../data/types';
import { minutesOf } from '../logic/filters';
import { shortLine } from '../logic/pantry';
import { fill, formatMinutes } from '../utils/translations';
import { RecipeImage } from './RecipeImage';

export function BookmarkButton({ recipe, className = '' }: { recipe: StoredRecipe; className?: string }) {
  const { t, lang, savedIds, saveRecipe, unsave } = useApp();
  const on = savedIds.has(recipe.id);
  return (
    <button type="button" aria-pressed={on} aria-label={fill(on ? t.unsaveRecipe : t.saveRecipe, { title: recipe.name[lang] })}
      onClick={() => void (on ? unsave(recipe.id) : saveRecipe(recipe))} className={`w-12 h-12 flex items-center justify-center text-brand ${className}`}>
      <span className="w-9 h-9 rounded-[10px] bg-white border border-line flex items-center justify-center"><Bookmark className={`w-5 h-5 ${on ? 'fill-brand' : ''}`} aria-hidden /></span>
    </button>
  );
}

function Facts({ recipe }: { recipe: StoredRecipe }) {
  const { t } = useApp();
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-muted">
      <span className="flex items-center gap-1 whitespace-nowrap"><Clock className="w-4 h-4" aria-hidden /> {formatMinutes(minutesOf(recipe), t)}</span>
      <span className="flex items-center gap-1 whitespace-nowrap"><Users className="w-4 h-4" aria-hidden /> {fill(t.servings, { count: recipe.servings })}</span>
    </span>
  );
}

/** Picture card for two-column grids. */
export function RecipeCard({ recipe, bookmark }: { recipe: StoredRecipe; bookmark?: ReactNode }) {
  const { lang, push } = useApp();
  return (
    <article className="relative bg-white border border-line rounded-2xl overflow-hidden flex">
      <button type="button" onClick={() => push({ kind: 'recipe', id: recipe.id })} className="w-full text-left flex flex-col rounded-2xl">
        <RecipeImage src={recipe.image?.src} alt="" className="w-full aspect-[6/5]" />
        <span className="p-3 flex flex-col gap-1.5">
          <span className="text-base font-semibold leading-snug line-clamp-2">{recipe.name[lang]}</span>
          <Facts recipe={recipe} />
        </span>
      </button>
      {bookmark ?? <BookmarkButton recipe={recipe} className="absolute top-0.5 right-0.5" />}
    </article>
  );
}

/** Row with the photo on the left, for search results and pantry matches. */
export function RecipeRow({ recipe, showMatch }: { recipe: StoredRecipe; showMatch?: boolean }) {
  const { lang, t, push, matchOf } = useApp();
  const match = showMatch ? matchOf(recipe) : null;
  const names = match ? [...new Set(match.missing.map((n) => shortLine(recipe, n, lang)))] : [];
  const listed = names.slice(0, 3).join(', ');
  return (
    <article className="relative bg-white border border-line rounded-2xl">
      <button type="button" onClick={() => push({ kind: 'recipe', id: recipe.id })} className="w-full text-left flex gap-3 p-2.5 rounded-2xl">
        <RecipeImage src={recipe.image?.src} alt="" small className="w-28 min-h-28 self-stretch shrink-0 rounded-xl" />
        <span className="min-w-0 flex-1 flex flex-col gap-1 py-1">
          <span className="text-[17px] font-semibold leading-snug pr-10">{recipe.name[lang]}</span>
          {match ? (
            <>
              <span className="text-sm font-medium text-brand flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden /> {fill(t.matches, { have: match.have, total: match.total })}</span>
              <span className="text-sm text-muted leading-snug">
                {names.length ? fill(t.stillNeed, { names: names.length > 3 ? fill(t.plusMore, { names: listed, count: names.length - 3 }) : listed }) : t.haveAll}
              </span>
            </>
          ) : (
            <>
              <span className="text-sm text-muted leading-snug line-clamp-2">{recipe.about[lang]}</span>
              <span className="mt-auto pt-1"><Facts recipe={recipe} /></span>
            </>
          )}
        </span>
      </button>
      <BookmarkButton recipe={recipe} className="absolute top-0.5 right-0.5" />
    </article>
  );
}

const PAGE = 24;

/** Draws long lists in parts: the next part is added when the end comes close to the screen. */
export function RecipeList({ recipes, rows, showMatch }: { recipes: StoredRecipe[]; rows?: boolean; showMatch?: boolean }) {
  const { t } = useApp();
  const [shown, setShown] = useState(PAGE);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => setShown(PAGE), [recipes]);
  useEffect(() => {
    if (!end.current) return;
    const watcher = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setShown((n) => n + PAGE), { rootMargin: '600px' });
    watcher.observe(end.current);
    return () => watcher.disconnect();
  }, [shown, recipes]);
  return (
    <>
      <div className={rows ? 'grid grid-cols-1 md:grid-cols-2 gap-3' : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3'}>
        {recipes.slice(0, shown).map((r) => (rows ? <RecipeRow key={r.id} recipe={r} showMatch={showMatch} /> : <RecipeCard key={r.id} recipe={r} />))}
      </div>
      {recipes.length > shown && <div ref={end} className="py-6 text-center text-sm text-muted">{t.loadingMore}</div>}
    </>
  );
}
