import { useMemo, useState } from 'react';
import { ArrowRight, ChartNoAxesColumnIncreasing, Clock, Globe, Search, Users } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { minutesOf } from '../logic/filters';
import { haptic } from '../native/haptics';
import { fill, formatMinutes } from '../utils/translations';
import { countryOf, POPULAR, usePhotoOf } from './CountryParts';
import { RecipeCard } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { Flag, Page, SectionTitle } from './ui';
import { ViralRow } from './ViralView';

const SLIDES = 5;

function Featured({ recipes }: { recipes: StoredRecipe[] }) {
  const { t, lang, openRecipe } = useApp();
  const [at, setAt] = useState(0);
  return (
    <section aria-label={t.featured}>
      <div onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain pb-12 -mb-12">
        {recipes.map((r, i) => (
          <button key={r.id} type="button" onClick={(e) => openRecipe(r.id, e.currentTarget.querySelector('[data-photo]'))} className="still group w-full shrink-0 snap-start text-left px-4">
            <span data-photo={r.id} className="block rounded-[1.75rem] overflow-hidden"><RecipeImage src={r.image?.src} alt="" category={r.category} eager={i === 0} large className="w-full h-64 md:h-96" /></span>
            <span className="relative -mt-11 mx-3 bg-white rounded-3xl shadow-float p-3 pl-4 flex items-center gap-3 transition-[scale] duration-300 ease-(--spring) group-active:scale-[0.98]">
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-semibold text-brand">{t.featured}</span>
                <span className="block text-[1.35rem] leading-tight font-extrabold tracking-[-0.025em]">{r.name[lang]}</span>
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[13px] text-muted">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" aria-hidden /> {formatMinutes(minutesOf(r), t)}</span>
                  <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" aria-hidden /> {fill(t.servings, { count: r.servings })}</span>
                  <span className="flex items-center gap-1"><ChartNoAxesColumnIncreasing className="w-3.5 h-3.5" aria-hidden /> {t.difficulty[r.difficulty]}</span>
                </span>
              </span>
              <span className="w-12 h-12 shrink-0 rounded-full bg-brand text-white flex items-center justify-center"><ArrowRight className="w-5 h-5" aria-hidden /></span>
            </span>
          </button>
        ))}
      </div>
      <div aria-hidden className="relative mt-3 flex justify-center gap-1.5">{recipes.map((r, i) => <span key={r.id} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ease-glide ${i === at ? 'w-6 bg-brand' : 'w-1.5 bg-ink/15'}`} />)}</div>
    </section>
  );
}

export function HomeView() {
  const { t, lang, byCountry, push, showCountries } = useApp();
  const photoOf = usePhotoOf();
  /** Pulling the page down shows the next group of dishes. */
  const [turn, setTurn] = useState(0);
  /** The same for the popular recipes alone. */
  const [popularTurn, setPopularTurn] = useState(0);

  // The recipe files list the best-known dishes of a country first, so "popular" takes the first ones of the main cuisines.
  const { featured, popular } = useMemo(() => {
    const withPhoto = (id: string) => (byCountry.get(id) ?? []).filter((r) => r.image);
    const malaysian = withPhoto('MY');
    const take = (list: StoredRecipe[], from: number, n: number) => Array.from({ length: Math.min(n, list.length) }, (_, i) => list[(from + i) % list.length]);
    const others = COUNTRIES.filter((c) => c.rank > 0 && c.rank < 99).flatMap((c) => take(withPhoto(c.id), popularTurn, 1));
    const featured = take(malaysian, turn * SLIDES, SLIDES);
    const rest = malaysian.filter((r) => !featured.includes(r));
    return { featured, popular: [...take(rest, popularTurn * 4, 4), ...others].filter((r, i, all) => all.indexOf(r) === i).slice(0, 10) };
  }, [byCountry, turn, popularTurn]);

  const search = (small?: boolean) => (
    <button type="button" onClick={() => push({ kind: 'search' })} className={`w-full bg-white text-muted text-left flex items-center gap-2.5 px-4 ${small ? 'h-12 rounded-full text-[15px] font-medium animate-rise' : 'h-13 rounded-2xl border border-line'}`}>
      <Search className="w-5 h-5 shrink-0" aria-hidden /> <span className="truncate">{small ? t.searchBtn : t.searchPlaceholder}</span>
    </button>
  );

  return (
    <Page heading={t.tabHome} compact={<div className="px-1">{search(true)}</div>} onRefresh={async () => { haptic('success'); setTurn((n) => n + 1); setPopularTurn((n) => n + 1); }}
      banner={<div className="max-w-6xl mx-auto"><Featured key={turn} recipes={featured} /></div>}>
      <h1 className="sr-only">{t.tabHome}</h1>
      <div className="mt-3">{search()}</div>

      <section className="mt-4">
        <SectionTitle title={t.exploreByCountry} onSeeAll={showCountries} />
        <div className="rail gap-3 pb-1">
          {POPULAR.map((id) => {
            const country = countryOf(id);
            return (
              <button key={id} type="button" onClick={() => push({ kind: 'cuisine', country: id })} className="w-19 flex flex-col items-center text-center text-[13px] font-semibold leading-tight">
                <span className="relative block w-17 h-17 mx-auto mb-2">
                  <RecipeImage src={photoOf(id)} alt="" small className="w-full h-full rounded-full ring-3 ring-white shadow-soft" />
                  <Flag country={country} className="absolute -right-1 bottom-0 w-7 h-[21px] border-2! border-white!" />
                </span>
                {country.name[lang]}
              </button>
            );
          })}
          <button type="button" onClick={showCountries} className="w-19 flex flex-col items-center text-center text-[13px] font-semibold leading-tight">
            <span className="w-17 h-17 mx-auto mb-2 rounded-full bg-sage text-brand flex items-center justify-center"><Globe className="w-7 h-7" aria-hidden /></span>
            {t.otherCountries}
          </button>
        </div>
      </section>

      <ViralRow />

      <section className="mt-4">
        <SectionTitle title={t.popularRecipes} onSeeAll={() => push({ kind: 'search' })} onReload={() => setPopularTurn(popularTurn + 1)} />
        <div key={popularTurn} className="animate-rise grid grid-cols-2 md:grid-cols-4 gap-3">{popular.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
      </section>
    </Page>
  );
}
