import { useMemo, useState } from 'react';
import { Check, Globe, Search } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, Country, getCountry } from '../data/countries';
import { plain } from '../logic/filters';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { Dialog } from './Dialog';
import { RecipeImage } from './RecipeImage';
import { Flag, SearchField } from './ui';

/** Malaysia first, then the other well-known cuisines. */
export const POPULAR = ['MY', 'ID', 'JP', 'KR', 'TH', 'IT', 'IN', 'CN', 'US'];

/** A photo of the first dish of a country that has one. */
export function usePhotoOf() {
  const { byCountry } = useApp();
  return (id: string) => byCountry.get(id)?.find((r) => r.image)?.image?.src;
}

/** Country with a photo behind its name. */
export function CountryCard({ country, sub, on, small, onClick }: { country: Country; sub?: string; on?: boolean; small?: boolean; onClick: () => void }) {
  const { lang } = useApp();
  const photoOf = usePhotoOf();
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`on-dark relative overflow-hidden text-left text-white ${small ? 'w-28 h-28 rounded-3xl' : 'w-36 h-40 rounded-3xl'} ${on ? 'ring-3 ring-brand ring-offset-3 ring-offset-paper' : ''}`}>
      <RecipeImage src={photoOf(country.id)} alt="" small className="absolute! inset-0 w-full h-full" />
      <span className="absolute inset-0 bg-linear-to-t from-[#002616]/90 via-[#002616]/25 to-transparent" />
      <span className="absolute inset-x-3 bottom-2.5">
        <Flag country={country} className="w-7 h-[21px]" />
        <span className={`block mt-1.5 font-bold leading-tight ${small ? 'text-sm' : 'text-base'}`}>{country.name[lang]}</span>
        {sub && <span className="block text-[13px]">{sub}</span>}
      </span>
    </button>
  );
}

/** Last box of a sideways row: everything that is not in the row. */
export function OtherCard({ count, onClick }: { count: number; onClick: () => void }) {
  const { t } = useApp();
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" className="w-28 h-28 rounded-3xl bg-sage text-brand-dark p-3 flex flex-col items-start text-left">
      <Globe className="w-7 h-7 text-brand" aria-hidden />
      <span className="mt-auto text-sm font-bold leading-tight">{t.otherCountries}</span>
      <span className="text-xs">{fill(t.countMore, { count })}</span>
    </button>
  );
}

/** Every country, A to Z, with a search box. */
export function CountryPicker({ value, onPick, onClose }: { value?: string; onPick: (id: string) => void; onClose: () => void }) {
  const { t, lang } = useApp();
  const [search, setSearch] = useState('');
  const list = useMemo(() => {
    const q = plain(search.trim());
    return COUNTRIES.filter((c) => !q || plain(`${c.name.ms} ${c.name.en}`).includes(q)).sort((a, b) => a.name[lang].localeCompare(b.name[lang]));
  }, [search, lang]);
  return (
    <Dialog title={t.chooseCountry} closeLabel={t.close} onClose={onClose}>
      <SearchField value={search} onChange={setSearch} placeholder={t.searchCountries} />
      <ul className="mt-3 min-h-[45dvh] bg-white rounded-3xl shadow-soft px-4 divide-y divide-line">
        {list.map((c) => (
          <li key={c.id}>
            <button type="button" aria-pressed={value === c.id} onClick={() => { haptic('select'); onPick(c.id); onClose(); }} className="still w-full min-h-14 flex items-center gap-3.5 text-left text-base font-semibold">
              <Flag country={c} /> <span className="flex-1 min-w-0">{c.name[lang]}</span> {value === c.id && <Check className="w-5 h-5 text-brand" aria-hidden />}
            </button>
          </li>
        ))}
        {!list.length && <li role="status" className="py-6 text-center text-muted flex items-center justify-center gap-2"><Search className="w-5 h-5" aria-hidden /> {t.noCountryFound}</li>}
      </ul>
    </Dialog>
  );
}

export const countryOf = (id: string) => getCountry(id)!;
