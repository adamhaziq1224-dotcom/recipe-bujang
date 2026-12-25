import { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { loadMoreOfCountry } from '../data/downloads';
import { Course, COURSES } from '../data/types';
import { courseOf, isPopular } from '../logic/courses';
import { Filters, findRecipes, NO_FILTERS } from '../logic/filters';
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
  const [course, setCourse] = useState<Course | 'popular' | 'all'>('all');
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [choosing, setChoosing] = useState(false);

  // Popular dishes first. Inside both parts the order of the recipe files stays.
  const own = useMemo(() => recipes.filter((r) => r.country === countryId).sort((a, b) => Number(isPopular(b)) - Number(isPopular(a))), [recipes, countryId]);
  const counts = useMemo(() => {
    const n = new Map<string, number>([['all', own.length], ['popular', own.filter(isPopular).length]]);
    own.forEach((r) => n.set(courseOf(r), (n.get(courseOf(r)) ?? 0) + 1));
    return n;
  }, [own]);
  const found = useMemo(
    () => findRecipes(own, '', filters, matchOf, lang).filter((r) => course === 'all' || (course === 'popular' ? isPopular(r) : courseOf(r) === course)),
    [own, filters, matchOf, lang, course]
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
          <Chips<typeof course> label={t.courseLabel} value={course} onChange={setCourse} options={([['all', t.allRecipesChip], ['popular', t.popularDishes], ...COURSES.map((c) => [c, t.course[c]])] as [typeof course, string][])
            .filter(([id]) => counts.get(id)).map(([id, label]) => ({ id, label: <>{label} <span className="opacity-70 tabular-nums">{counts.get(id)}</span></> }))} />
        </div>
        <FilterButton filters={filters} onClick={() => setChoosing(true)} />
      </div>
      <ActiveFilters filters={filters} onChange={setFilters} />
      <p role="status" className="text-sm text-muted my-2.5">{fill(t.showingRecipes, { count: found.length })}</p>
      {course === 'popular' && <p className="text-[13px] text-muted -mt-1.5 mb-2.5">{t.popularNote}</p>}
      {found.length ? <div key={`list-${course}`} className="animate-rise"><RecipeList recipes={found} /></div> : (
        <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}>
          <button type="button" onClick={() => { setFilters(NO_FILTERS); setCourse('all'); }} className={btnSoft}>{t.clearAll}</button>
        </Empty>
      )}
      <LoadMore name={name} key={`more-${course}`} load={(report) => loadMoreOfCountry(countryId, course === 'popular' ? 'all' : course, report)} lang={lang} onAdded={reloadRecipes} />
      <button type="button" onClick={() => push({ kind: 'ai', country: countryId })} className={`${btnOutline} w-full mt-6`}>
        <Sparkles className="w-5 h-5" aria-hidden /> {fill(t.generateAIForCountry, { country: name })}
      </button>
      {choosing && <FilterDialog filters={filters} onChange={setFilters} onClose={() => setChoosing(false)} count={found.length} country={countryId} />}
    </Page>
  );
}
