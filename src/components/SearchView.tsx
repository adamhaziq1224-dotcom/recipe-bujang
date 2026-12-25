import { useDeferredValue, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { countFilters, Filters, findRecipes, NO_FILTERS } from '../logic/filters';
import { fill, formatMinutes } from '../utils/translations';
import { FilterDialog } from './FilterDialog';
import { RecipeList } from './RecipeCard';
import { btnSoft, Empty, Page, SearchField } from './ui';

/** The chosen filters as chips that can be taken off one by one. */
export function ActiveFilters({ filters, onChange }: { filters: Filters; onChange: (f: Filters) => void }) {
  const { t, lang } = useApp();
  const chips: { label: string; off: Partial<Filters> }[] = [];
  const add = (label: string, off: Partial<Filters>) => chips.push({ label, off });
  if (filters.country) add(getCountry(filters.country)!.name[lang], { country: undefined, cuisine: undefined });
  if (filters.cuisine) add(t.cuisine[filters.cuisine] ?? filters.cuisine, { cuisine: undefined });
  if (filters.course) add(t.course[filters.course], { course: undefined });
  if (filters.category) add(t.category[filters.category], { category: undefined });
  if (filters.maxMinutes) add(fill(t.underMinutes, { time: formatMinutes(filters.maxMinutes, t) }), { maxMinutes: undefined });
  if (filters.difficulty) add(t.difficulty[filters.difficulty], { difficulty: undefined });
  if (filters.pantry) add(filters.pantry === 'all' ? t.pantryAll : t.pantryNear, { pantry: undefined });
  filters.without.forEach((a) => add(fill(t.withoutChip, { name: t.allergen[a] }), { without: filters.without.filter((x) => x !== a) }));
  if (!chips.length) return null;
  return (
    <div className="flex flex-wrap gap-2 mt-3">
      {chips.map((c) => (
        <button key={c.label} type="button" onClick={() => onChange({ ...filters, ...c.off })} aria-label={fill(t.removeFilter, { name: c.label })} className="min-h-12 pl-4 pr-3 rounded-2xl bg-sage text-brand-dark text-sm font-medium flex items-center gap-2">
          {c.label} <X className="w-4 h-4" aria-hidden />
        </button>
      ))}
      <button type="button" onClick={() => onChange({ ...NO_FILTERS, sort: filters.sort })} className="min-h-12 px-2 text-sm font-medium text-brand">{t.clearAll}</button>
    </div>
  );
}

export function FilterButton({ filters, onClick }: { filters: Filters; onClick: () => void }) {
  const { t } = useApp();
  const n = countFilters(filters);
  return (
    <button type="button" onClick={onClick} aria-label={n ? `${t.filterAndSort} (${n})` : t.filterAndSort} className={`relative w-12 h-12 shrink-0 rounded-2xl border flex items-center justify-center ${n ? 'bg-sage border-brand text-brand-dark' : 'bg-white border-line text-ink'}`}>
      <SlidersHorizontal className="w-5 h-5" aria-hidden />
      {n > 0 && <span aria-hidden className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-brand text-white text-xs font-semibold flex items-center justify-center">{n}</span>}
    </button>
  );
}

export function SearchView({ start }: { start?: Partial<Filters> }) {
  const { t, lang, recipes, matchOf } = useApp();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<Filters>({ ...NO_FILTERS, ...start });
  const [choosing, setChoosing] = useState(false);
  const query = useDeferredValue(search);
  const found = useMemo(() => findRecipes(recipes, query, filters, matchOf, lang), [recipes, query, filters, matchOf, lang]);
  const forPantry = !!filters.pantry || filters.sort === 'pantry';

  return (
    <Page title={t.searchBtn}>
      <div className="flex gap-2">
        <SearchField value={search} onChange={setSearch} placeholder={t.searchPlaceholder} autoFocus={!start} />
        <FilterButton filters={filters} onClick={() => setChoosing(true)} />
      </div>
      <ActiveFilters filters={filters} onChange={setFilters} />
      <div className="flex items-baseline justify-between gap-3 mt-4 mb-3">
        <h1 className="text-xl font-semibold tracking-tight">{query || countFilters(filters) ? t.searchTitle : t.allRecipes}</h1>
        <p role="status" className="text-sm text-muted shrink-0">{fill(t.showingRecipes, { count: found.length })}</p>
      </div>
      {found.length ? <RecipeList recipes={found} rows showMatch={forPantry} /> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}>
          {(search || countFilters(filters) > 0) && <button type="button" onClick={() => { setSearch(''); setFilters(NO_FILTERS); }} className={btnSoft}>{t.clearAll}</button>}
        </Empty>
      )}
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} />}
    </Page>
  );
}
