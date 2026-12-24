import { useMemo, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, Country } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { plain } from '../logic/filters';
import { fill } from '../utils/translations';
import { RecipeImage } from './RecipeImage';
import { Empty, Flag, Page, PageTitle, SearchField, SectionTitle } from './ui';

export function ExploreView() {
  const { t, lang, recipes, push } = useApp();
  const [search, setSearch] = useState('');

  const byCountry = useMemo(() => {
    const map = new Map<string, StoredRecipe[]>();
    recipes.forEach((r) => { const list = map.get(r.country); if (list) list.push(r); else map.set(r.country, [r]); });
    return map;
  }, [recipes]);

  const q = plain(search.trim());
  const listed = COUNTRIES.filter((c) => {
    const own = byCountry.get(c.id);
    return own && (!q || plain([c.name.ms, c.name.en, ...own.flatMap((r) => [r.name.ms, r.name.en])].join(' ')).includes(q));
  });
  const malaysia = listed.find((c) => c.rank === 0);
  const popular = listed.filter((c) => c.rank > 0 && c.rank < 99);
  const others = listed.filter((c) => c.rank === 99).sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
  const photoOf = (c: Country) => byCountry.get(c.id)!.find((r) => r.image)?.image?.src;
  const count = (c: Country) => fill(t.showingRecipes, { count: byCountry.get(c.id)!.length });

  const row = (c: Country) => (
    <button key={c.id} type="button" onClick={() => push({ kind: 'cuisine', country: c.id })} className="w-full text-left bg-white border border-line rounded-2xl p-3 flex items-center gap-3 hover:bg-surface">
      <Flag country={c} className="w-10 h-[30px]" />
      <span className="flex-1 min-w-0">
        <span className="block text-[17px] font-semibold leading-snug">{c.name[lang]}</span>
        <span className="block text-[13px] text-muted leading-snug line-clamp-2">{fill(t.andMore, { dishes: byCountry.get(c.id)!.slice(0, 2).map((r) => r.name[lang].replace(/\s*\(.*?\)/g, '')).join(', ') })}</span>
        <span className="block text-[13px] text-brand font-medium mt-0.5">{count(c)}</span>
      </span>
      <RecipeImage src={photoOf(c)} alt="" small className="w-20 h-16 rounded-xl shrink-0" />
      <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
    </button>
  );

  return (
    <Page>
      <PageTitle title={t.countryTitle} sub={t.countrySubtitle} />
      <div className="mt-4"><SearchField value={search} onChange={setSearch} placeholder={t.countrySearchPlaceholder} /></div>
      {listed.length === 0 && <div role="status"><Empty Icon={Search} title={t.noCountryFound} sub={t.noRecipesSub} /></div>}
      {malaysia && (
        <button type="button" onClick={() => push({ kind: 'cuisine', country: malaysia.id })} className="on-dark mt-4 w-full text-left bg-brand text-white rounded-2xl overflow-hidden flex min-h-32">
          <span className="flex-1 min-w-0 py-5 pl-5 pr-3 flex flex-col justify-center gap-2.5">
            <span className="flex flex-wrap items-center gap-x-3 gap-y-2"><Flag country={malaysia} className="w-11 h-8 shrink-0" /><span className="text-2xl font-bold tracking-tight min-w-0 break-words">{malaysia.name[lang]}</span></span>
            <span className="self-start bg-sage text-brand-dark rounded-lg px-3 py-1 text-sm font-medium">{count(malaysia)}</span>
          </span>
          <RecipeImage src={photoOf(malaysia)} alt="" className="w-2/5 shrink-0" />
        </button>
      )}
      {popular.length > 0 && <section className="mt-6"><SectionTitle title={t.popularCuisines} /><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{popular.map(row)}</div></section>}
      {others.length > 0 && <section className="mt-6"><SectionTitle title={t.otherCountries} /><div className="grid grid-cols-1 md:grid-cols-2 gap-3">{others.map(row)}</div></section>}
    </Page>
  );
}
