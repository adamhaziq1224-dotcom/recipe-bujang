import { memo, ReactNode, useEffect, useRef, useState } from 'react';
import { Bookmark, CheckCircle2, Clock, Ellipsis, ShoppingBasket, Users } from 'lucide-react';
import { useApp } from '../appContext';
import type { StoredRecipe } from '../data/types';
import { minutesOf } from '../logic/filters';
import { useLongPress } from '../logic/gestures';
import { shortLine } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill, formatMinutes } from '../utils/translations';
import { RecipeImage, SkeletonCard } from './RecipeImage';

/** The bookmark drawing. It pops when it changes to saved, and not when it is first drawn. */
export function BookmarkFace({ on, className = 'w-5 h-5' }: { on: boolean; className?: string }) {
  const first = useRef(on);
  const changed = first.current !== on;
  if (changed) first.current = false;
  return <Bookmark key={String(on)} className={`${className} ${on ? `fill-current ${changed ? 'animate-pop' : ''}` : ''}`} aria-hidden />;
}

export function BookmarkButton({ recipe, className = '' }: { recipe: StoredRecipe; className?: string }) {
  const { t, lang, savedIds, saveRecipe, unsave } = useApp();
  const on = savedIds.has(recipe.id);
  return (
    <button type="button" aria-pressed={on} aria-label={fill(on ? t.unsaveRecipe : t.saveRecipe, { title: recipe.name[lang] })}
      onClick={() => { haptic(on ? 'tick' : 'success'); void (on ? unsave(recipe.id) : saveRecipe(recipe)); }} className={`w-12 h-12 flex items-center justify-center text-brand ${className}`}>
      <span className="w-9 h-9 rounded-full glass shadow-soft flex items-center justify-center"><BookmarkFace on={on} className="w-[18px] h-[18px]" /></span>
    </button>
  );
}

export function Facts({ recipe }: { recipe: StoredRecipe }) {
  const { t } = useApp();
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-muted">
      <span className="flex items-center gap-1 whitespace-nowrap"><Clock className="w-3.5 h-3.5" aria-hidden /> {formatMinutes(minutesOf(recipe), t)}</span>
      <span className="flex items-center gap-1 whitespace-nowrap"><Users className="w-3.5 h-3.5" aria-hidden /> {fill(t.servings, { count: recipe.servings })}</span>
    </span>
  );
}

/** Tap opens the recipe with its photo travelling along. Holding, or the three dots, opens the menu. */
function useCard(recipe: StoredRecipe) {
  const { openRecipe, openMenu } = useApp();
  const box = useRef<HTMLElement>(null);
  const hold = useLongPress(() => openMenu(recipe));
  return { box, hold, open: () => openRecipe(recipe.id, box.current?.querySelector('[data-photo]')), menu: () => openMenu(recipe) };
}

function MenuButton({ recipe, onClick, className }: { recipe: StoredRecipe; onClick: () => void; className: string }) {
  const { t, lang } = useApp();
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" aria-label={fill(t.moreOptions, { title: recipe.name[lang] })} className={`w-12 h-12 flex items-end justify-end p-3 text-muted ${className}`}>
      <Ellipsis className="w-5 h-5" aria-hidden />
    </button>
  );
}

/** Picture card for two-column grids. The whole card is one button, with the smaller buttons on top of it. */
export const RecipeCard = memo(function RecipeCard({ recipe, bookmark }: { recipe: StoredRecipe; bookmark?: ReactNode }) {
  const { lang } = useApp();
  const { box, hold, open, menu } = useCard(recipe);
  return (
    <article ref={box} {...hold} className="press lazy-card relative bg-white rounded-3xl shadow-soft overflow-hidden flex flex-col">
      <div data-photo={recipe.id} className="rounded-t-3xl overflow-hidden"><RecipeImage src={recipe.image?.src} alt="" category={recipe.category} retry className="w-full aspect-[6/5]" /></div>
      <div className="p-3.5 pr-9 flex flex-col gap-1.5">
        <h3 className="text-[15px] font-bold leading-snug tracking-tight line-clamp-2">
          <button type="button" onClick={open} className="still text-left after:absolute after:inset-0">{recipe.name[lang]}</button>
        </h3>
        <Facts recipe={recipe} />
      </div>
      <MenuButton recipe={recipe} onClick={menu} className="absolute bottom-0 right-0" />
      {bookmark ?? <BookmarkButton recipe={recipe} className="absolute top-1 right-1" />}
    </article>
  );
});

/** Only a photo with the name under it, for sideways rows. */
export const PhotoCard = memo(function PhotoCard({ recipe }: { recipe: StoredRecipe }) {
  const { lang } = useApp();
  const { box, hold, open } = useCard(recipe);
  return (
    <article ref={box} {...hold} className="press relative w-34 md:w-44">
      <div data-photo={recipe.id} className="rounded-3xl overflow-hidden shadow-soft"><RecipeImage src={recipe.image?.src} alt="" small category={recipe.category} className="w-full aspect-[7/6]" /></div>
      <h3 className="mt-2 px-1 text-center text-[13px] font-semibold leading-tight line-clamp-2">
        <button type="button" onClick={open} className="still after:absolute after:inset-0">{recipe.name[lang]}</button>
      </h3>
    </article>
  );
});

/** Row with the photo on the left, for search results and pantry matches. */
export const RecipeRow = memo(function RecipeRow({ recipe, showMatch }: { recipe: StoredRecipe; showMatch?: boolean }) {
  const { lang, t, matchOf } = useApp();
  const { box, hold, open, menu } = useCard(recipe);
  const match = showMatch ? matchOf(recipe) : null;
  const names = match ? [...new Set(match.missing.map((n) => shortLine(recipe, n, lang)))] : [];
  return (
    <article ref={box} {...hold} className="press relative bg-white rounded-3xl shadow-soft flex gap-3.5 p-2.5">
      <div data-photo={recipe.id} className="w-28 min-h-28 shrink-0 rounded-2xl overflow-hidden flex"><RecipeImage src={recipe.image?.src} alt="" small category={recipe.category} retry className="w-full min-h-full" /></div>
      <div className="min-w-0 flex-1 flex flex-col gap-1 py-1">
        <h3 className="text-base font-bold leading-snug tracking-tight pr-10"><button type="button" onClick={open} className="still text-left after:absolute after:inset-0">{recipe.name[lang]}</button></h3>
        {match ? (
          <>
            {names.length ? (
              <>
                <MatchBar have={match.have} total={match.total} />
                <p className="text-[13px] text-muted leading-snug pr-8 flex gap-1.5"><ShoppingBasket className="w-4 h-4 shrink-0 mt-px" aria-hidden /><span>{fill(t.stillNeed, { names: names.length > 4 ? fill(t.plusMore, { names: names.slice(0, 4).join(', '), count: names.length - 4 }) : names.join(', ') })}</span></p>
              </>
            ) : <p className="text-sm font-semibold text-brand flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden /> {t.haveAll}</p>}
            {!names.length && <span className="mt-auto pt-1 pr-8"><Facts recipe={recipe} /></span>}
          </>
        ) : (
          <>
            <p className="text-sm text-muted leading-snug line-clamp-2">{recipe.about[lang]}</p>
            <span className="mt-auto pt-1 pr-8"><Facts recipe={recipe} /></span>
          </>
        )}
      </div>
      <MenuButton recipe={recipe} onClick={menu} className="absolute bottom-0 right-0" />
      <BookmarkButton recipe={recipe} className="absolute top-1 right-1" />
    </article>
  );
});

/** How many ingredients of a recipe are at home. */
export function MatchBar({ have, total }: { have: number; total: number }) {
  const { t } = useApp();
  return (
    <span className="block pr-8">
      <span className="block text-[13px] font-semibold text-brand">{fill(t.matches, { have, total })}</span>
      <span aria-hidden className="block mt-1 h-1.5 rounded-full bg-sage overflow-hidden"><span className="block h-full rounded-full bg-brand origin-left" style={{ width: `${(have / Math.max(1, total)) * 100}%` }} /></span>
    </span>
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
      {recipes.length > shown && (
        <div ref={end} role="status" aria-label={t.loadingMore} className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">{[1, 2].map((n) => <SkeletonCard key={n} />)}</div>
      )}
    </>
  );
}
