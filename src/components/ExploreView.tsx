import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Flame, Globe, Search } from 'lucide-react';
import { ExploreType, useApp } from '../appContext';
import { COUNTRIES, Country, Region } from '../data/countries';
import type { Category, StoredRecipe } from '../data/types';
import { findUpdates } from '../logic/downloadTools';
import { findByName, plain } from '../logic/filters';
import { fill } from '../utils/translations';
import { CountryCard, countryOf, POPULAR, usePhotoOf } from './CountryParts';
import { RecipeList, RecipeRow } from './RecipeCard';
import { CATEGORY_ICONS, RecipeImage } from './RecipeImage';
import { btnOutline, Chips, Empty, Flag, Page, PageTitle, SearchField, SectionTitle } from './ui';

const DISHES = 5;
const KINDS: Category[] = ['drink', 'dessert', 'rice', 'noodles', 'meat', 'seafood', 'vegetable', 'soup', 'bread', 'snack', 'breakfast'];

/** One dish of every country, then the second one of every country, and so on, so a list is not 60 Malaysian dishes first. */
function aroundTheWorld(recipes: StoredRecipe[]): StoredRecipe[] {
  const seen = new Map<string, number>();
  return [...recipes].sort((a, b) => Number(!a.image) - Number(!b.image))
    .map((r) => { const n = seen.get(r.country) ?? 0; seen.set(r.country, n + 1); return { r, n }; })
    .sort((a, b) => a.n - b.n).map((x) => x.r);
}

export function ExploreView() {
  const { t, lang, recipes, byCountry, push, showToast, explore, setExploreType } = useApp();
  const photoOf = usePhotoOf();
  const [search, setSearch] = useState('');
  const { type } = explore;
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!explore.jump) return;
    setSearch('');
    // After the page is on the screen.
    const later = requestAnimationFrame(() => list.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(later);
  }, [explore.jump]);
  const [region, setRegion] = useState<Region | 'all'>('all');

  /** How many dishes of a search are shown. */
  const [size, setSize] = useState(DISHES);

  const query = useDeferredValue(search.trim());
  const q = plain(query);
  const all = useMemo(() => COUNTRIES.filter((c) => byCountry.has(c.id)).sort((a, b) => a.name[lang].localeCompare(b.name[lang])), [byCountry, lang]);
  const shown = region === 'all' ? all : all.filter((c) => c.region === region);
  // A search gives the dishes with that name, and the countries: the ones with that name first, then where the dishes come from.
  const dishes = useMemo(() => findByName(recipes, query), [recipes, query]);
  const places = useMemo(() => {
    const named = all.filter((c) => q && [c.name.ms, c.name.en].some((n) => plain(n).includes(q)));
    const from = [...new Set(dishes.map((r) => r.country))].map((id) => all.find((c) => c.id === id)).filter((c) => c && !named.includes(c)) as Country[];
    return { named, from };
  }, [all, dishes, q]);
  const ofType = useMemo(() => {
    if (type === 'country') return [];
    // The recipe files list the best-known dishes of a country first.
    if (type === 'popular') return aroundTheWorld(all.flatMap((c) => byCountry.get(c.id)!.filter((r) => r.image).slice(0, c.rank < 99 ? 3 : 1)).sort((a, b) => (countryOf(a.country).rank) - (countryOf(b.country).rank)));
    return aroundTheWorld(recipes.filter((r) => r.category === type || (type === 'drink' && r.collections?.viral?.includes('drink'))));
  }, [type, recipes, all, byCountry]);
  const regions = [...new Set(COUNTRIES.map((c) => c.region))];
  const count = (c: Country) => fill(t.showingRecipes, { count: byCountry.get(c.id)?.length ?? 0 });
  const open = (c: Country) => push({ kind: 'cuisine', country: c.id });

  const refresh = async () => {
    try {
      const updates = await findUpdates();
      if (updates.length) showToast(fill(t.updatesFound, { count: updates.length }), 'success', { label: t.viewSaved, run: () => push({ kind: 'downloads' }) });
      else showToast(t.updatesNone);
    } catch (error) {
      console.warn('Update check failed:', error);
      showToast(navigator.onLine ? t.updatesFailed : t.downloadOffline, 'error');
    }
  };

  // Countries under their first letter, like the contacts on a phone.
  const letters = useMemo(() => {
    const groups = new Map<string, Country[]>();
    shown.forEach((c) => { const l = plain(c.name[lang])[0].toUpperCase(); groups.set(l, [...(groups.get(l) ?? []), c]); });
    return [...groups];
  }, [shown, lang]);

  const malaysia = countryOf('MY');
  const grid = (list: Country[]) => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
      {list.map((c) => (
        <button key={c.id} type="button" onClick={() => open(c)} className="bg-white rounded-3xl shadow-soft p-3.5 text-left">
          <Flag country={c} className="w-9 h-[27px]" />
          <span className="block mt-2.5 text-base font-bold leading-tight tracking-tight break-words">{c.name[lang]}</span>
          <span className="block mt-0.5 text-[13px] text-muted">{count(c)}</span>
        </button>
      ))}
    </div>
  );
  const countries = (list: Country[]) => <section className="mt-4"><SectionTitle title={`${t.countriesFound} (${list.length})`} />{grid(list)}</section>;
  return (
    <Page heading={t.countryTitle} onRefresh={refresh}>
      <PageTitle title={t.countryTitle} sub={t.countrySubtitle} />
      <div className="mt-3"><SearchField value={search} onChange={(v) => { setSearch(v); setSize(DISHES); }} placeholder={t.countrySearchPlaceholder} /></div>
      {!q && (
        <>
          <button type="button" onClick={() => open(malaysia)} className="on-dark mt-3.5 relative block w-full h-44 md:h-72 rounded-[1.75rem] overflow-hidden text-left text-white shadow-soft">
            <RecipeImage src={photoOf('MY')} alt="" eager large className="absolute! inset-0 w-full h-full" />
            <span className="absolute inset-0 bg-linear-to-t from-[#002616]/90 via-[#002616]/20 to-transparent" />
            <span className="absolute left-5 bottom-4"><Flag country={malaysia} className="w-10 h-[30px]" /><span className="block mt-1.5 text-3xl font-extrabold tracking-[-0.03em]">{malaysia.name[lang]}</span><span className="block text-[15px]">{count(malaysia)}</span></span>
          </button>
          <section className="mt-4">
            <SectionTitle title={t.popularCuisines} />
            <div className="rail gap-3 pb-1">{POPULAR.slice(1).map(countryOf).filter((c) => byCountry.has(c.id)).map((c) => <CountryCard key={c.id} country={c} sub={count(c)} onClick={() => open(c)} />)}</div>
          </section>
          <div ref={list} className="mt-5 scroll-mt-20">
            <SectionTitle title={type === 'popular' ? t.popularWorld : type === 'country' ? t.allCountriesAz : t.category[type]} />
            <Chips<ExploreType> label={t.typeLabel} value={type} onChange={setExploreType} options={[
              { id: 'popular', label: <><Flame className="w-4 h-4" aria-hidden /> {t.popular}</> },
              { id: 'country', label: <><Globe className="w-4 h-4" aria-hidden /> {t.countryLabel}</> },
              ...KINDS.map((k) => { const Icon = CATEGORY_ICONS[k]; return { id: k, label: <><Icon className="w-4 h-4" aria-hidden /> {t.category[k]}</> }; }),
            ]} />
          </div>
          {type === 'country'
            ? <div className="mt-1.5"><Chips<Region | 'all'> label={t.regionLabel} value={region} onChange={setRegion} options={[{ id: 'all', label: t.all }, ...regions.map((r) => ({ id: r, label: t.region[r] }))]} /></div>
            : <div key={type} className="mt-2 animate-rise"><p role="status" className="text-sm text-muted mb-2.5">{fill(t.showingRecipes, { count: ofType.length })}</p><RecipeList recipes={ofType} /></div>}
        </>
      )}
      {q ? (
        <div role="region" aria-label={t.searchTitle}>
          <p role="status" className="sr-only">{fill(t.showingRecipes, { count: dishes.length })}</p>
          {places.named.length > 0 && countries(places.named)}
          {dishes.length > 0 && (
            <section className="mt-4">
              <SectionTitle title={`${t.dishes} (${dishes.length})`} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">{dishes.slice(0, size).map((r) => <RecipeRow key={r.id} recipe={r} />)}</div>
              {dishes.length > size && <button type="button" onClick={() => setSize(size + DISHES * 2)} className={`${btnOutline} w-full mt-3`}>{t.showMore}</button>}
            </section>
          )}
          {places.from.length > 0 && countries(places.from)}
          {!dishes.length && !places.named.length && <Empty Icon={Search} title={t.nothingFound} sub={t.nothingFoundSub} />}
        </div>
      ) : type === 'country' && letters.map(([letter, list]) => (
        <section key={letter} aria-label={letter} className="mt-2.5">
          <h3 className="text-sm font-bold text-brand px-1 pb-1.5">{letter}</h3>
          {grid(list)}
        </section>
      ))}
    </Page>
  );
}
