import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, Country, Region } from '../data/countries';
import { findUpdates } from '../logic/downloadTools';
import { plain } from '../logic/filters';
import { fill } from '../utils/translations';
import { CountryCard, countryOf, POPULAR, usePhotoOf } from './CountryParts';
import { RecipeImage } from './RecipeImage';
import { Chips, Empty, Flag, Page, PageTitle, SearchField, SectionTitle } from './ui';

export function ExploreView() {
  const { t, lang, byCountry, push, showToast } = useApp();
  const photoOf = usePhotoOf();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState<Region | 'all'>('all');

  const q = plain(search.trim());
  const listed = useMemo(() => COUNTRIES
    .filter((c) => byCountry.has(c.id) && (!q || plain([c.name.ms, c.name.en, ...byCountry.get(c.id)!.flatMap((r) => [r.name.ms, r.name.en])].join(' ')).includes(q)))
    .sort((a, b) => a.name[lang].localeCompare(b.name[lang])), [byCountry, q, lang]);
  const shown = q || region === 'all' ? listed : listed.filter((c) => c.region === region);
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
  return (
    <Page heading={t.countryTitle} onRefresh={refresh}>
      <PageTitle title={t.countryTitle} sub={t.countrySubtitle} />
      <div className="mt-3"><SearchField value={search} onChange={setSearch} placeholder={t.countrySearchPlaceholder} /></div>
      {!q && (
        <>
          <button type="button" onClick={() => open(malaysia)} className="on-dark mt-3.5 relative block w-full h-44 md:h-72 rounded-[1.75rem] overflow-hidden text-left text-white shadow-soft">
            <RecipeImage src={photoOf('MY')} alt="" eager className="absolute! inset-0 w-full h-full" />
            <span className="absolute inset-0 bg-linear-to-t from-[#002616]/90 via-[#002616]/20 to-transparent" />
            <span className="absolute left-5 bottom-4"><Flag country={malaysia} className="w-10 h-[30px]" /><span className="block mt-1.5 text-3xl font-extrabold tracking-[-0.03em]">{malaysia.name[lang]}</span><span className="block text-[15px]">{count(malaysia)}</span></span>
          </button>
          <section className="mt-4">
            <SectionTitle title={t.popularCuisines} />
            <div className="rail gap-3 pb-1">{POPULAR.slice(1).map(countryOf).filter((c) => byCountry.has(c.id)).map((c) => <CountryCard key={c.id} country={c} sub={count(c)} onClick={() => open(c)} />)}</div>
          </section>
          <div className="mt-5"><SectionTitle title={t.allCountriesAz} /></div>
          <Chips<Region | 'all'> label={t.regionLabel} value={region} onChange={setRegion} options={[{ id: 'all', label: t.all }, ...regions.map((r) => ({ id: r, label: t.region[r] }))]} />
        </>
      )}
      {!shown.length && <div role="status"><Empty Icon={Search} title={t.noCountryFound} sub={t.noRecipesSub} /></div>}
      {letters.map(([letter, list]) => (
        <section key={letter} aria-label={letter} className="mt-2.5">
          <h3 className="text-sm font-bold text-brand px-1 pb-1.5">{letter}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
            {list.map((c) => (
              <button key={c.id} type="button" onClick={() => open(c)} className="bg-white rounded-3xl shadow-soft p-3.5 text-left">
                <Flag country={c} className="w-9 h-[27px]" />
                <span className="block mt-2.5 text-base font-bold leading-tight tracking-tight break-words">{c.name[lang]}</span>
                <span className="block mt-0.5 text-[13px] text-muted">{count(c)}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
