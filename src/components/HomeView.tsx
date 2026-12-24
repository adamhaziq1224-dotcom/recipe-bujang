import { useMemo } from 'react';
import { ChevronRight, Ellipsis, Search } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, getCountry } from '../data/countries';
import { RecipeCard } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { Flag, Page, SectionTitle } from './ui';

const SHORTCUTS = ['MY', 'JP', 'KR', 'US', 'TH', 'CN', 'IN'];

export function HomeView() {
  const { t, lang, recipes, push, goTab } = useApp();

  // The recipe files list the best-known dishes of a country first, so "popular" takes the first ones of the main cuisines.
  const { featured, popular } = useMemo(() => {
    const first = (id: string, n: number) => recipes.filter((r) => r.country === id).sort((a, b) => Number(!a.image) - Number(!b.image)).slice(0, n);
    const malaysian = first('MY', 5);
    const others = COUNTRIES.filter((c) => c.rank > 0 && c.rank < 99).flatMap((c) => first(c.id, 1));
    return { featured: malaysian[0], popular: [...malaysian.slice(1), ...others].slice(0, 8) };
  }, [recipes]);

  return (
    <Page>
      <h1 className="sr-only">{t.tabHome}</h1>
      <button type="button" onClick={() => push({ kind: 'search' })} className="w-full h-12 bg-surface border border-line rounded-[14px] px-4 flex items-center gap-3 text-muted text-left">
        <Search className="w-5 h-5 shrink-0" aria-hidden /> <span className="truncate">{t.searchPlaceholder}</span>
      </button>

      {featured && (
        <button type="button" onClick={() => push({ kind: 'recipe', id: featured.id })} className="on-dark mt-4 relative block w-full text-left rounded-2xl overflow-hidden bg-brand-dark text-white">
          <RecipeImage src={featured.image?.src} alt="" className="w-full h-72 md:h-96" />
          <span className="absolute inset-x-0 bottom-0 bg-brand-dark/85 p-4 flex items-end gap-3">
            <span className="flex-1 min-w-0">
              <span className="block text-sm">{t.featured}</span>
              <span className="block text-[1.625rem] leading-tight font-bold tracking-tight">{featured.name[lang]}</span>
              <span className="block text-sm mt-1 leading-snug line-clamp-2">{featured.about[lang]}</span>
            </span>
            <span className="w-10 h-10 shrink-0 rounded-full bg-sage text-brand-dark flex items-center justify-center"><ChevronRight className="w-5 h-5" aria-hidden /></span>
          </span>
        </button>
      )}

      <section className="mt-5">
        <SectionTitle title={t.exploreByCountry} onSeeAll={() => goTab('explore')} />
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {SHORTCUTS.map((id, i) => {
            const country = getCountry(id)!;
            return (
              <button key={id} type="button" onClick={() => push({ kind: 'cuisine', country: id })} className={`${i > 2 ? 'hidden md:flex' : 'flex'} bg-sage rounded-xl px-1 py-3 min-h-20 flex-col items-center gap-2 text-[13px] font-medium text-center leading-tight`}>
                <Flag country={country} className="w-9 h-[27px]" /> {country.name[lang]}
              </button>
            );
          })}
          <button type="button" onClick={() => goTab('explore')} className="bg-sage rounded-xl px-1 py-3 min-h-20 flex flex-col items-center gap-2 text-[13px] font-medium">
            <Ellipsis className="w-7 h-[27px]" aria-hidden /> {t.more}
          </button>
        </div>
      </section>

      <section className="mt-5">
        <SectionTitle title={t.popularRecipes} onSeeAll={() => push({ kind: 'search' })} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{popular.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
      </section>
    </Page>
  );
}
