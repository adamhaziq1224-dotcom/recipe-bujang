import { useDeferredValue, useMemo, useState } from 'react';
import { CakeSlice, Cookie, Croissant, CupSoda, Flame, LucideIcon, Search, Store, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../appContext';
import { loadMoreViral } from '../data/downloads';
import { StoredRecipe, VIRAL_GROUPS, ViralGroup } from '../data/types';
import { Filters, findRecipes, NO_FILTERS } from '../logic/filters';
import { fill } from '../utils/translations';
import { FilterDialog } from './FilterDialog';
import { LoadMore } from './LoadMore';
import { RecipeList } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { ActiveFilters, FilterButton } from './SearchView';
import { btnSoft, Chips, Empty, Page, PageTitle, SearchField, SectionTitle } from './ui';

const ICONS: Record<ViralGroup, LucideIcon> = { main: UtensilsCrossed, street: Store, snack: Cookie, dessert: CakeSlice, pastry: Croissant, drink: CupSoda };

/** Name without the explanation in brackets, for small cards. */
const shortName = (r: StoredRecipe, lang: 'ms' | 'en') => r.name[lang].replace(/\s*\(.*?\)/g, '');

const ROW = 8;

/** Sideways row on Home: square photos with the name below. */
export function ViralRow() {
  const { t, lang, viral, push, openRecipe } = useApp();
  const all = useMemo(() => viral.all.filter((r) => r.image), [viral]);
  const [from, setFrom] = useState(0);
  if (!all.length) return null;
  // The next dishes after the ones on the screen. At the end it starts again from the first.
  const picks = Array.from({ length: Math.min(ROW, all.length) }, (_, i) => all[(from + i) % all.length]);
  return (
    <section className="mt-4">
      <SectionTitle title={t.viralFood} onSeeAll={() => push({ kind: 'viral' })} onReload={all.length > ROW ? () => setFrom((from + ROW) % all.length) : undefined} />
      <div key={from} className="rail gap-3 pb-1 animate-rise">
        {picks.map((r) => (
          <button key={r.id} type="button" onClick={(e) => openRecipe(r.id, e.currentTarget.querySelector('[data-photo]'))} className="w-32 flex flex-col items-center text-center">
            <span data-photo={r.id} className="block w-32 h-28 rounded-3xl overflow-hidden shadow-soft"><RecipeImage src={r.image?.src} alt="" small category={r.category} className="w-full h-full" /></span>
            <span className="mt-2 text-sm font-semibold leading-tight line-clamp-2">{shortName(r, lang)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

/** Dishes from many countries that are popular in Malaysia right now, picked by hand. */
export function ViralView() {
  const { t, lang, viral, matchOf, reloadRecipes } = useApp();
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<ViralGroup | 'all'>('all');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [choosing, setChoosing] = useState(false);
  const query = useDeferredValue(search);
  const found = useMemo(
    () => findRecipes(viral.all.filter((r) => kind === 'all' || r.collections?.viral?.includes(kind)), query, filters, matchOf, lang),
    [viral, query, filters, matchOf, lang, kind]
  );

  return (
    <Page title={t.viralFood}>
      <PageTitle title={t.viralFood} sub={t.viralSub} />
      <div className="mt-3 flex gap-2"><SearchField value={search} onChange={setSearch} placeholder={t.viralSearch} /><FilterButton filters={filters} onClick={() => setChoosing(true)} /></div>
      <div className="mt-2.5">
        <Chips<ViralGroup | 'all'> label={t.categoryLabel} value={kind} onChange={setKind} options={[
          { id: 'all', label: <><Flame className="w-4 h-4" aria-hidden /> {t.all}</> },
          ...VIRAL_GROUPS.map((k) => { const Icon = ICONS[k]; return { id: k, label: <><Icon className="w-4 h-4" aria-hidden /> {t.viralKind[k]}</> }; }),
        ]} />
      </div>
      <ActiveFilters filters={filters} onChange={setFilters} />
      <p role="status" className="text-sm text-muted my-2.5">{fill(t.showingRecipes, { count: found.length })}</p>
      {found.length ? <RecipeList recipes={found} /> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}><button type="button" onClick={() => { setSearch(''); setKind('all'); setFilters(NO_FILTERS); }} className={btnSoft}>{t.clearAll}</button></Empty>
      )}
      <LoadMore name={t.viralFood} load={(report) => loadMoreViral(kind, report)} lang={lang} onAdded={reloadRecipes} />
      <p className="mt-5 text-[13px] text-muted text-center leading-relaxed">{t.viralNote}</p>
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} />}
    </Page>
  );
}
