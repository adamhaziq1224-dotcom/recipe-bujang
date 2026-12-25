import { useState } from 'react';
import { ArrowRight, ChevronDown, Eye, LucideIcon, MapPin, Play, Share2, X } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { lineStatuses } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { Dialog } from './Dialog';
import { BookmarkButton, BookmarkFace, Facts } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { btnPrimary } from './ui';

export interface MenuItem { Icon: LucideIcon | (() => React.ReactNode); label: string; run: () => void; danger?: boolean }

/** The list inside a long-press menu. */
export function MenuList({ items }: { items: MenuItem[] }) {
  return (
    <ul className="bg-white rounded-3xl shadow-soft divide-y divide-line overflow-hidden">
      {items.map(({ Icon, label, run, danger }) => (
        <li key={label}>
          <button type="button" onClick={run} className={`still w-full min-h-14 px-4 flex items-center gap-3.5 text-left text-base font-medium active:bg-surface ${danger ? 'text-danger' : ''}`}>
            <Icon className={`w-5 h-5 shrink-0 ${danger ? '' : 'text-brand'}`} aria-hidden /> {label}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function RecipeMenu({ recipe, onClose, onPreview }: { recipe: StoredRecipe; onClose: () => void; onPreview: () => void }) {
  const { t, lang, savedIds, saveRecipe, unsave, shareRecipe, push } = useApp();
  const saved = savedIds.has(recipe.id);
  const country = getCountry(recipe.country);
  const then = (work: () => void) => () => { onClose(); work(); };
  return (
    <Dialog title={recipe.name[lang]} closeLabel={t.close} onClose={onClose}>
      <MenuList items={[
        { Icon: Eye, label: t.quickPreview, run: onPreview },
        { Icon: () => <span className="text-brand"><BookmarkFace on={saved} /></span>, label: saved ? t.removeFromSaved : t.saveToListBtn, run: then(() => { haptic('success'); void (saved ? unsave(recipe.id) : saveRecipe(recipe)); }) },
        { Icon: Share2, label: t.share, run: then(() => shareRecipe(recipe.id)) },
        { Icon: Play, label: t.startCooking, run: then(() => push({ kind: 'cook', id: recipe.id, servings: recipe.servings })) },
        ...(country ? [{ Icon: MapPin, label: fill(t.moreFrom, { country: country.name[lang] }), run: then(() => push({ kind: 'cuisine', country: country.id })) }] : []),
      ]} />
    </Dialog>
  );
}

/** A look at a recipe without leaving the list. It opens up to show the ingredients. */
export function RecipePreview({ recipe, onClose }: { recipe: StoredRecipe; onClose: () => void }) {
  const { t, lang, pantry, openRecipe } = useApp();
  const [more, setMore] = useState(false);
  const statuses = pantry.items.length ? lineStatuses(recipe, pantry.items) : [];
  return (
    <Dialog floating title={recipe.name[lang]} closeLabel={t.close} onClose={onClose}>
      {(close) => (
        <>
          <div className="relative p-1.5 pb-0">
            <div data-preview className="rounded-[1.7rem] overflow-hidden"><RecipeImage src={recipe.image?.src} alt={recipe.image ? recipe.name[lang] : ''} category={recipe.category} retry eager large className="w-full h-60" /></div>
            <button type="button" onClick={close} aria-label={t.close} className="absolute top-3 right-3 w-12 h-12 flex items-center justify-center"><span className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center"><X className="w-5 h-5" aria-hidden /></span></button>
          </div>
          <div className="px-5 pt-4 pb-5">
            <div className="flex items-start gap-2">
              <h2 className="flex-1 min-w-0 text-[1.65rem] leading-tight font-extrabold tracking-[-0.03em]">{recipe.name[lang]}</h2>
              <BookmarkButton recipe={recipe} className="-mr-2 -mt-1 shrink-0" />
            </div>
            <p className={`mt-1.5 text-[15px] leading-relaxed ${more ? '' : 'line-clamp-3'}`}>{recipe.about[lang]}</p>
            <div className="mt-3"><Facts recipe={recipe} /></div>
            <button type="button" aria-expanded={more} onClick={() => { haptic('tick'); setMore(!more); }} className="mt-1 min-h-12 w-full flex items-center justify-between text-[15px] font-semibold text-brand">
              {more ? t.hideIngredients : t.viewIngredients} <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${more ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            <div inert={!more} className={`grid transition-[grid-template-rows] duration-300 ease-glide ${more ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <ul className="overflow-hidden">
                {recipe.ingredients[lang].map((line, i) => (
                  <li key={i} className="py-1.5 text-sm flex gap-2.5"><span aria-hidden className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${statuses[i] === 'missing' ? 'border border-muted' : 'bg-brand'}`} /><span className="flex-1">{line}</span>{statuses[i] === 'missing' && <span className="text-xs text-muted shrink-0">{t.missing}</span>}</li>
                ))}
              </ul>
            </div>
            <button type="button" onClick={(e) => { const photo = e.currentTarget.closest('dialog')?.querySelector('[data-preview]'); openRecipe(recipe.id, photo); onClose(); }} className={`${btnPrimary} w-full mt-3`}>{t.viewRecipe} <ArrowRight className="w-5 h-5" aria-hidden /></button>
          </div>
        </>
      )}
    </Dialog>
  );
}
