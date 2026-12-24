import { memo, useRef, useState } from 'react';
import { ChartNoAxesColumnIncreasing, Check, ChevronDown, Circle, CircleCheck, Clock, Play, Plus, ShoppingCart, Users } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { minutesOf } from '../logic/filters';
import { useLongPress } from '../logic/gestures';
import { getIngredient } from '../logic/ingredients';
import { lineStatuses, missingItems, Named, pantryName } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill, formatMinutes } from '../utils/translations';
import { BookmarkButton } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { btnOutline, btnPrimary, btnSoft, Flag } from './ui';

/** A recipe on the pantry page: what is at home, what is missing, and what to do about it. */
export const MatchCard = memo(function MatchCard({ recipe }: { recipe: StoredRecipe }) {
  const { t, lang, pantry, shopping, matchOf, openRecipe, openMenu, openCart, push, showToast } = useApp();
  const [open, setOpen] = useState(false);
  const photo = useRef<HTMLButtonElement>(null);
  const hold = useLongPress(() => openMenu(recipe));
  const match = matchOf(recipe);
  const missing = missingItems(recipe, match, pantry.items);
  const ready = !match.missing.length;
  const listed = !ready && missing.every((i) => shopping.has(i.id));
  const country = getCountry(recipe.country);
  const name = recipe.name[lang];
  const statuses = open ? lineStatuses(recipe, pantry.items) : [];
  const view = () => openRecipe(recipe.id, photo.current);

  const have = async (item: Named) => {
    try {
      await pantry.put([{ ...item, amount: null, unit: getIngredient(item.id)?.unit ?? 'pcs' }]);
    } catch {
      return;
    }
    haptic('success');
    const before = shopping.items;
    if (shopping.has(item.id)) shopping.set(before.filter((i) => i.id !== item.id));
    showToast(fill(t.itemAdded, { name: pantryName(item, lang) }), 'success', { label: t.undo, run: () => { void pantry.remove([item.id]).catch(() => {}); shopping.set(before); } });
  };
  const buy = () => {
    if (listed) return openCart();
    const before = shopping.items;
    const fresh = shopping.add(missing);
    haptic('success');
    showToast(fill(t.itemsListed, { count: fresh.length }), 'success', { label: t.undo, run: () => shopping.set(before) });
  };

  return (
    <article {...hold} className="bg-white rounded-3xl shadow-soft p-3 animate-rise">
      <div className="flex gap-3">
        <button ref={photo} data-photo={recipe.id} type="button" onClick={view} tabIndex={-1} aria-hidden className="w-22 h-22 shrink-0 rounded-2xl overflow-hidden"><RecipeImage src={recipe.image?.src} alt="" small category={recipe.category} className="w-full h-full" /></button>
        <div className="flex-1 min-w-0">
          <h3 className="text-[17px] font-bold leading-snug tracking-tight pt-0.5"><button type="button" onClick={view} className="text-left">{name}</button></h3>
          <p className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[13px] text-muted">
            {country && <span className="flex items-center gap-1.5"><Flag country={country} className="w-5 h-[15px] rounded-sm!" /> {country.name[lang]}</span>}
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" aria-hidden /> {formatMinutes(minutesOf(recipe), t)}</span>
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" aria-hidden /><span className="sr-only">{t.portions}: </span>{recipe.servings}</span>
            <span className="flex items-center gap-1"><ChartNoAxesColumnIncreasing className="w-3.5 h-3.5" aria-hidden /> {t.difficulty[recipe.difficulty]}</span>
          </p>
        </div>
        <BookmarkButton recipe={recipe} className="shrink-0 -mt-1 -mr-1" />
      </div>

      <button type="button" aria-expanded={open} onClick={() => { haptic('tick'); setOpen(!open); }} className="still w-full min-h-12 flex items-center justify-between gap-2 text-sm font-semibold text-left">
        <span className={`flex items-center gap-1.5 ${ready ? 'text-brand' : ''}`}>{ready && <CircleCheck className="w-4.5 h-4.5" aria-hidden />}{ready ? t.haveAll : fill(t.haveOf, { have: match.have, total: match.total })}</span>
        <span className="flex items-center gap-1 text-brand shrink-0">{open ? t.hide : t.ingredientsHeading} <ChevronDown className={`w-4.5 h-4.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden /></span>
      </button>
      <span aria-hidden className="block h-1.5 rounded-full bg-sage overflow-hidden"><span className="block h-full rounded-full bg-brand transition-[width] duration-500 ease-glide" style={{ width: `${(match.have / Math.max(1, match.total)) * 100}%` }} /></span>

      {open && (
        <ul className="mt-3 space-y-1.5 text-sm animate-rise">
          {recipe.ingredients[lang].map((line, i) => statuses[i] !== 'water' && (
            <li key={i} className={`flex gap-2 leading-snug ${statuses[i] === 'missing' ? 'text-warn' : ''}`}>
              {statuses[i] === 'missing' ? <Circle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> : <CircleCheck className="w-4 h-4 mt-0.5 shrink-0 text-brand" aria-hidden />}
              <span>{line}<span className="sr-only">, {statuses[i] === 'missing' ? t.missing : t.inPantry}</span></span>
            </li>
          ))}
        </ul>
      )}
      {!ready && (
        <div className="mt-3">
          <p className="text-[13px] text-muted mb-1.5">{t.tapIfHave}</p>
          <div className="flex flex-wrap gap-2">
            {missing.map((i) => <button key={i.id} type="button" onClick={() => void have(i)} aria-label={fill(t.iHave, { name: pantryName(i, lang) })} className="min-h-11 px-3.5 rounded-2xl border border-dashed border-warn/60 text-warn text-sm font-semibold inline-flex items-center gap-1.5 text-left leading-tight"><Plus className="w-4 h-4 shrink-0" aria-hidden /> {pantryName(i, lang)}</button>)}
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {ready
          ? <button type="button" onClick={() => push({ kind: 'cook', id: recipe.id, servings: recipe.servings })} className={`${btnPrimary} flex-[2_1_auto] px-3! whitespace-nowrap`}><Play className="w-4.5 h-4.5 fill-current" aria-hidden /> {t.startCooking}</button>
          : <button type="button" onClick={buy} className={`${listed ? btnSoft : btnPrimary} flex-[2_1_auto] px-3! whitespace-nowrap`}>{listed ? <Check className="w-4.5 h-4.5" aria-hidden /> : <ShoppingCart className="w-4.5 h-4.5" aria-hidden />} {listed ? t.onList : t.addToList}</button>}
        <button type="button" onClick={view} className={`${btnOutline} flex-1 px-3! whitespace-nowrap`}>{t.viewRecipe}</button>
      </div>
    </article>
  );
});
