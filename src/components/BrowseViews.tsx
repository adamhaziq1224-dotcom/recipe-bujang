import { ReactNode, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Search, Sparkles, X } from 'lucide-react';
import { COUNTRIES, Country, getCountry } from '../data/countries';
import type { Category, StoredRecipe } from '../data/types';
import { useAndroidBack } from '../native/backButton';
import { fill, Language, TRANSLATIONS } from '../utils/translations';
import { LoadMore } from './LoadMore';
import { RecipeCard } from './RecipeCard';
import { RecipeDetail } from './RecipeDetail';

export interface BrowseProps {
  recipes: StoredRecipe[];
  lang: Language;
  savedIds: Set<string>;
  onSave: (recipe: StoredRecipe) => void;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const PAGE = 24;
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Searches both languages, so "chicken" also finds recipes while the app is in Malay. */
function matches(recipe: StoredRecipe, query: string): boolean {
  if (!query) return true;
  const country = getCountry(recipe.country);
  const text = plain([
    recipe.name.ms, recipe.name.en, country?.name.ms, country?.name.en,
    ...recipe.ingredients.ms, ...recipe.ingredients.en,
  ].join(' '));
  return plain(query).split(/\s+/).filter(Boolean).every((word) => text.includes(word));
}

function SearchBox({ value, onChange, placeholder, clearLabel }: { value: string; onChange: (v: string) => void; placeholder: string; clearLabel: string }) {
  return (
    <div className="relative max-w-xl">
      <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6e6e62]" aria-hidden />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="w-full bg-white border border-[#d9d9d0] rounded-2xl pl-13 pr-12 py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-[#5a5a40] [&::-webkit-search-cancel-button]:hidden" />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label={clearLabel} className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 text-[#6e6e62] cursor-pointer">
          <X className="w-5 h-5" aria-hidden />
        </button>
      )}
    </div>
  );
}

function Chips<T extends string>({ options, value, onChange }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 scrollbar-none">
      {options.map((o) => (
        <button key={o.id} type="button" onClick={() => onChange(o.id)} aria-pressed={value === o.id}
          className={`px-4 py-2.5 rounded-full text-sm font-bold whitespace-nowrap cursor-pointer ${value === o.id ? 'bg-[#2d2d2a] text-white' : 'bg-white text-[#5a5a40] border border-[#e5e5df]'}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Search, filters and cards. Used by Explore and by each country. */
function RecipeGrid({ recipes, lang, savedIds, onSave, onOpen, byCuisine }: Omit<BrowseProps, 'showToast'> & { onOpen: (r: StoredRecipe) => void; byCuisine: boolean }) {
  const t = TRANSLATIONS[lang];
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [shown, setShown] = useState(PAGE);
  const query = useDeferredValue(search);

  const groupOf = (r: StoredRecipe) => (byCuisine ? r.cuisine : r.category);
  const options = useMemo(() => {
    const present = [...new Set(recipes.map(groupOf))];
    const order = byCuisine ? Object.keys(t.cuisine) : Object.keys(t.category);
    present.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return [{ id: 'all', label: t.all }, ...present.map((id) => ({ id, label: byCuisine ? t.cuisine[id] ?? id : t.category[id as Category] }))];
  }, [recipes, lang, byCuisine]);

  const found = useMemo(() => recipes.filter((r) => (filter === 'all' || groupOf(r) === filter) && matches(r, query)), [recipes, filter, query, byCuisine]);
  useEffect(() => setShown(PAGE), [filter, query]);

  return (
    <div className="space-y-5">
      <SearchBox value={search} onChange={setSearch} placeholder={t.searchPlaceholder} clearLabel={t.clearSearch} />
      {options.length > 2 && <Chips options={options} value={filter} onChange={setFilter} />}
      <p className="text-sm font-bold text-[#5a5a40]" role="status">{fill(t.showingRecipes, { count: found.length })}</p>
      {found.length === 0 ? (
        <div className="bg-white p-10 rounded-[28px] border border-[#e5e5df] text-center">
          <Search className="w-10 h-10 text-[#8a7f6d] mx-auto mb-3" aria-hidden />
          <h3 className="text-[#3a3a2a] font-bold text-lg">{t.noRecipesFound}</h3>
          <p className="text-[#5c5c4e] mt-1 text-sm">{t.noRecipesSub}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {found.slice(0, shown).map((r) => (
            <RecipeCard key={r.id} recipe={r} lang={lang} saved={savedIds.has(r.id)} onOpen={() => onOpen(r)} onSave={() => onSave(r)} />
          ))}
        </div>
      )}
      {found.length > shown && (
        <div className="text-center">
          <button type="button" onClick={() => setShown(shown + PAGE)} className="px-6 py-3 rounded-full border border-[#5a5a40] text-[#5a5a40] font-bold bg-white cursor-pointer">{t.showMore}</button>
        </div>
      )}
    </div>
  );
}

/** Keeps the list on the page behind the recipe, so going back returns to the same place. */
function WithDetail({ open, close, props, children }: { open: StoredRecipe | null; close: () => void; props: BrowseProps; children: ReactNode }) {
  useAndroidBack(!!open, close);
  return (
    <>
      <div className={`h-full overflow-y-auto p-4 md:p-8 ${open ? 'invisible absolute inset-0' : ''}`} aria-hidden={!!open}>{children}</div>
      {open && (
        <div className="absolute inset-0">
          <RecipeDetail recipe={open} lang={props.lang} saved={props.savedIds.has(open.id)} onBack={close} onSave={() => props.onSave(open)} showToast={props.showToast} />
        </div>
      )}
    </>
  );
}

export function ExploreView(props: BrowseProps) {
  const t = TRANSLATIONS[props.lang];
  const [open, setOpen] = useState<StoredRecipe | null>(null);
  return (
    <WithDetail open={open} close={() => setOpen(null)} props={props}>
      <div className="max-w-6xl mx-auto space-y-7 pb-24">
        <div className="bg-[#5a5a40] text-white p-7 md:p-10 rounded-[32px]">
          <h2 className="text-3xl md:text-4xl font-serif font-bold italic leading-tight max-w-xl">{t.exploreTitle}</h2>
          <p className="text-white/90 text-sm md:text-base mt-3 max-w-lg leading-relaxed">{t.exploreSubtitle}</p>
          <p className="font-bold text-sm mt-4">{fill(t.exploreBadge, { count: props.recipes.length })}</p>
        </div>
        <RecipeGrid {...props} byCuisine={false} onOpen={setOpen} />
      </div>
    </WithDetail>
  );
}

function CountryCard({ country, recipes, lang, onOpen, large }: { country: Country; recipes: StoredRecipe[]; lang: Language; onOpen: () => void; large?: boolean }) {
  const t = TRANSLATIONS[lang];
  return (
    <button type="button" onClick={onOpen} className={`text-left rounded-3xl border cursor-pointer flex gap-4 items-center ${large ? 'bg-[#5a5a40] text-white border-[#5a5a40] p-7 w-full' : 'bg-white text-[#3a3a2a] border-[#e5e5df] p-4 hover:border-[#5a5a40]'}`}>
      <span className={large ? 'text-6xl' : 'text-4xl'} aria-hidden>{country.flag}</span>
      <span className="min-w-0">
        <span className={`block font-bold ${large ? 'text-2xl font-serif italic' : 'text-base'}`}>{country.name[lang]}</span>
        <span className={`block text-sm ${large ? 'text-white/90' : 'text-[#5c5c4e]'}`}>{fill(t.showingRecipes, { count: recipes.length })}</span>
        <span className={`block text-xs mt-0.5 ${large ? 'text-white/90' : 'text-[#6e6e62]'}`}>{recipes.slice(0, 2).map((r) => r.name[lang].replace(/\s*\(.*?\)/g, '')).join(', ')}</span>
      </span>
    </button>
  );
}

export function CountryView({ onOpenAIGenerator, onRecipesChanged, ...props }: BrowseProps & { onOpenAIGenerator: (countryId: string) => void; onRecipesChanged: () => Promise<void> }) {
  const { recipes, lang } = props;
  const t = TRANSLATIONS[lang];
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState<StoredRecipe | null>(null);
  const [search, setSearch] = useState('');
  useAndroidBack(!!selected, () => setSelected(null));

  const byCountry = useMemo(() => {
    const map = new Map<string, StoredRecipe[]>();
    recipes.forEach((r) => map.set(r.country, [...(map.get(r.country) ?? []), r]));
    return map;
  }, [recipes]);
  const country = selected ? getCountry(selected) : undefined;
  const inCountry = (selected && byCountry.get(selected)) || [];

  if (country) {
    return (
      <WithDetail open={open} close={() => setOpen(null)} props={props}>
        <div className="max-w-6xl mx-auto space-y-6 pb-24">
          <button type="button" onClick={() => setSelected(null)} className="flex items-center gap-2 py-2 font-bold text-[#5a5a40] cursor-pointer">
            <ArrowLeft className="w-5 h-5" aria-hidden /> {t.allCountries}
          </button>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-serif font-bold italic text-[#3a3a2a]"><span aria-hidden>{country.flag}</span> {fill(t.recipesFromCountry, { country: country.name[lang] })}</h2>
              <p className="mt-2 text-sm text-green-800 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" aria-hidden /> {t.offlineReady}</p>
            </div>
            <button type="button" onClick={() => onOpenAIGenerator(country.id)} className="px-5 py-3 rounded-full border border-[#5a5a40] text-[#5a5a40] bg-white font-bold text-sm flex items-center gap-2 cursor-pointer">
              <Sparkles className="w-4 h-4" aria-hidden /> {fill(t.generateAIForCountry, { country: country.name[lang] })}
            </button>
          </div>
          <RecipeGrid key={country.id} {...props} recipes={inCountry} byCuisine={country.id === 'MY'} onOpen={setOpen} />
          <LoadMore key={`more-${country.id}`} country={country} lang={lang} onAdded={onRecipesChanged} />
        </div>
      </WithDetail>
    );
  }

  const q = plain(search.trim());
  const listed = COUNTRIES.filter((c) => byCountry.has(c.id) && (!q || plain([c.name.ms, c.name.en, ...byCountry.get(c.id)!.flatMap((r) => [r.name.ms, r.name.en])].join(' ')).includes(q)));
  const main = listed.filter((c) => c.rank === 0);
  const popular = listed.filter((c) => c.rank > 0 && c.rank < 99);
  const others = listed.filter((c) => c.rank === 99).sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
  const section = (title: string, list: Country[], large = false) =>
    list.length > 0 && (
      <section className="space-y-3">
        <h3 className="text-lg font-bold text-[#3a3a2a]">{title}</h3>
        <div className={large ? '' : 'grid sm:grid-cols-2 lg:grid-cols-3 gap-3'}>
          {list.map((c) => <CountryCard key={c.id} country={c} recipes={byCountry.get(c.id) ?? []} lang={lang} large={large} onOpen={() => setSelected(c.id)} />)}
        </div>
      </section>
    );

  return (
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8 pb-24">
        <div>
          <h2 className="text-3xl font-serif font-bold italic text-[#3a3a2a]">{t.countryTitle}</h2>
          <p className="text-[#5c5c4e] mt-2">{t.countrySubtitle}</p>
        </div>
        <SearchBox value={search} onChange={setSearch} placeholder={t.countrySearchPlaceholder} clearLabel={t.clearSearch} />
        {listed.length === 0 && <p className="text-[#5c5c4e]" role="status">{t.noCountryFound}</p>}
        {section(t.primaryCuisine, main, true)}
        {section(t.popularCuisines, popular)}
        {section(t.otherCountries, others)}
      </div>
    </div>
  );
}
