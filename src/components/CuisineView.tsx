import { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { Filters, findRecipes, Group, groupOf, GROUPS, NO_FILTERS } from '../logic/filters';
import { fill } from '../utils/translations';
import { FilterDialog } from './FilterDialog';
import { LoadMore } from './LoadMore';
import { RecipeList } from './RecipeCard';
import { ActiveFilters, FilterButton } from './SearchView';
import { btnOutline, btnSoft, Chips, Empty, Flag, IconButton, Leaf, Page } from './ui';

export function CuisineView({ countryId }: { countryId: string }) {
  const { t, lang, recipes, matchOf, push, reloadRecipes } = useApp();
  const country = getCountry(countryId)!;
  const name = country.name[lang];
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [choosing, setChoosing] = useState(false);

  const own = useMemo(() => recipes.filter((r) => r.country === countryId), [recipes, countryId]);
  const groups = GROUPS.filter((g) => own.some((r) => groupOf(r.category) === g));
  const found = useMemo(
    () => findRecipes(own, '', filters, matchOf, lang).filter((r) => group === 'all' || groupOf(r.category) === group),
    [own, filters, matchOf, lang, group]
  );
  const title = fill(t.cuisineOf, { country: name });

  return (
    <Page title={title} actions={<IconButton Icon={Search} label={t.searchBtn} onClick={() => push({ kind: 'search', filters: { country: countryId } })} />}
      banner={
        <div className="bg-brand-dark text-white relative overflow-hidden">
          <Leaf className="absolute -right-6 -bottom-10 w-44 h-44 text-white/10" />
          <div className="max-w-6xl mx-auto px-4 py-6 flex items-center gap-4">
            <Flag country={country} className="w-14 h-[42px]" />
            <div className="min-w-0"><h1 className="text-[1.625rem] leading-tight font-bold tracking-tight">{title}</h1><p className="mt-0.5">{fill(t.showingRecipes, { count: own.length })}</p></div>
          </div>
        </div>
      }>
      <div className="flex items-center gap-2">
        <div className="flex-1 min-w-0 overflow-hidden -ml-4 pl-4">
          <Chips<Group | 'all'> label={t.categoryLabel} value={group} onChange={setGroup} options={[{ id: 'all', label: t.all }, ...groups.map((g) => ({ id: g, label: t.group[g] }))]} />
        </div>
        <FilterButton filters={filters} onClick={() => setChoosing(true)} />
      </div>
      <ActiveFilters filters={filters} onChange={setFilters} />
      <p role="status" className="text-sm text-muted mt-3 mb-3">{fill(t.showingRecipes, { count: found.length })}</p>
      {found.length ? <RecipeList recipes={found} /> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}>
          <button type="button" onClick={() => { setFilters(NO_FILTERS); setGroup('all'); }} className={btnSoft}>{t.clearAll}</button>
        </Empty>
      )}
      <LoadMore country={country} lang={lang} onAdded={reloadRecipes} />
      <button type="button" onClick={() => push({ kind: 'ai', country: countryId })} className={`${btnOutline} w-full mt-6`}>
        <Sparkles className="w-5 h-5" aria-hidden /> {fill(t.generateAIForCountry, { country: name })}
      </button>
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} country={countryId} />}
    </Page>
  );
}
