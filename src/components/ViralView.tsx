import { useDeferredValue, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../appContext';
import { loadMoreViral } from '../data/downloads';
import { VIRAL_GROUPS, ViralGroup } from '../data/types';
import { Filters, findRecipes, NO_FILTERS } from '../logic/filters';
import { fill } from '../utils/translations';
import { FilterDialog } from './FilterDialog';
import { LoadMore } from './LoadMore';
import { RecipeList } from './RecipeCard';
import { ActiveFilters, FilterButton } from './SearchView';
import { btnSoft, Chips, Empty, Page, PageTitle, SearchField } from './ui';

/** The Viral Food collection. Its recipes are also on the page of their own country. */
export function ViralView() {
  const { t, lang, viral, matchOf, reloadRecipes } = useApp();
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<ViralGroup | 'all'>('all');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [choosing, setChoosing] = useState(false);
  const query = useDeferredValue(search);
  const found = useMemo(
    () => findRecipes(viral.all.filter((r) => group === 'all' || r.collections?.viral?.includes(group)), query, filters, matchOf, lang),
    [viral, group, query, filters, matchOf, lang]
  );
  const clear = () => { setSearch(''); setGroup('all'); setFilters(NO_FILTERS); };

  return (
    <Page title={t.viral}>
      <PageTitle title={t.viral} sub={t.viralSub} />
      <div className="mt-3 flex gap-2">
        <SearchField value={search} onChange={setSearch} placeholder={t.viralSearch} />
        <FilterButton filters={filters} onClick={() => setChoosing(true)} />
      </div>
      <div className="mt-2">
        <Chips<ViralGroup | 'all'> label={t.categoryLabel} value={group} onChange={setGroup} options={[{ id: 'all', label: t.all }, ...VIRAL_GROUPS.map((g) => ({ id: g, label: t.viralGroup[g] }))]} />
      </div>
      <ActiveFilters filters={filters} onChange={setFilters} />
      <p role="status" className="text-sm text-muted my-2.5">{fill(t.showingRecipes, { count: found.length })}</p>
      {found.length ? <RecipeList recipes={found} /> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}>
          <button type="button" onClick={clear} className={btnSoft}>{t.clearAll}</button>
        </Empty>
      )}
      <LoadMore lang={lang} name={t.viral} load={(report) => loadMoreViral(group, report)} onAdded={reloadRecipes} />
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} />}
    </Page>
  );
}
