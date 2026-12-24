import { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { loadMoreRecipes } from '../data/downloads';
import { Filters, findRecipes, Group, groupOf, GROUPS, NO_FILTERS } from '../logic/filters';
import { fill } from '../utils/translations';
import { FilterDialog } from './FilterDialog';
import { LoadMore } from './LoadMore';
import { RecipeList } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { ActiveFilters, FilterButton } from './SearchView';
import { btnOutline, btnSoft, Chips, Empty, Flag, IconButton, Page } from './ui';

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
    <Page title={title} actions={(clear) => <IconButton Icon={Search} raised={clear} label={t.searchBtn} onClick={() => push({ kind: 'search', filters: { country: countryId } })} />}
      immersive banner={
        <div className="on-dark relative h-64 md:h-80 text-white overflow-hidden">
          <RecipeImage src={own.find((r) => r.image)?.image?.src} alt="" small eager large className="absolute! inset-0 w-full h-full" />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-[#002616]/90 via-[#002616]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 max-w-6xl mx-auto px-5 pb-5">
            <Flag country={country} className="w-11 h-[33px]" />
            <h1 className="mt-2 text-3xl leading-tight font-extrabold tracking-[-0.035em]">{title}</h1>
            <p className="text-[15px]">{fill(t.showingRecipes, { count: own.length })}</p>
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
      <p role="status" className="text-sm text-muted my-2.5">{fill(t.showingRecipes, { count: found.length })}</p>
      {found.length ? <RecipeList recipes={found} /> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}>
          <button type="button" onClick={() => { setFilters(NO_FILTERS); setGroup('all'); }} className={btnSoft}>{t.clearAll}</button>
        </Empty>
      )}
      <LoadMore name={name} load={(report) => loadMoreRecipes(countryId, report)} lang={lang} onAdded={reloadRecipes} />
      <button type="button" onClick={() => push({ kind: 'ai', country: countryId })} className={`${btnOutline} w-full mt-6`}>
        <Sparkles className="w-5 h-5" aria-hidden /> {fill(t.generateAIForCountry, { country: name })}
      </button>
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} country={countryId} />}
    </Page>
  );
}
