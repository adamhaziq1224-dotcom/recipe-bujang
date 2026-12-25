import { ReactNode } from 'react';
import { useApp } from '../appContext';
import { COUNTRIES } from '../data/countries';
import { Allergen, Category, COURSES, Difficulty } from '../data/types';
import { countFilters, Filters, NO_FILTERS, Sort, TIMES } from '../logic/filters';
import { fill, formatMinutes } from '../utils/translations';
import { Dialog } from './Dialog';
import { btnPrimary, btnSoft, Chip } from './ui';

interface Props {
  filters: Filters;
  onChange: (f: Filters) => void;
  onClose: () => void;
  count: number;
  /** Set on a country's own page: the country cannot be changed there. */
  country?: string;
}

const box = 'w-full h-12 bg-white border border-line rounded-2xl px-3 text-base';
const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset><legend className="font-semibold text-[15px] mb-2">{title}</legend><div className="flex flex-wrap gap-2">{children}</div></fieldset>
);

export function FilterDialog({ filters, onChange, onClose, count, country }: Props) {
  const { t, lang, recipes, pantry } = useApp();
  const set = (part: Partial<Filters>) => onChange({ ...filters, ...part });
  /** Pressing a chosen option again takes it off. */
  const pick = <K extends keyof Filters>(key: K, value: Filters[K]) => set({ [key]: filters[key] === value ? undefined : value } as Partial<Filters>);
  const place = country ?? filters.country;
  const cuisines = place === 'MY' ? [...new Set(recipes.filter((r) => r.country === 'MY').map((r) => r.cuisine))] : [];
  const sorts = (Object.keys(t.sort) as Sort[]).filter((s) => s !== 'pantry' || pantry.items.length > 0);

  return (
    <Dialog title={t.filterAndSort} closeLabel={t.close} onClose={onClose} footer={
      <div className="flex gap-3">
        <button type="button" disabled={!countFilters(filters) && filters.sort === 'standard'} onClick={() => onChange(NO_FILTERS)} className={btnSoft}>{t.clearAll}</button>
        <button type="button" onClick={onClose} className={`${btnPrimary} flex-1`}>{fill(t.showResults, { count })}</button>
      </div>
    }>
      <div className="space-y-6">
        <Part title={t.sortBy}>{sorts.map((s) => <Chip key={s} on={filters.sort === s} onClick={() => set({ sort: s })}>{t.sort[s]}</Chip>)}</Part>
        {!country && (
          <label className="block"><span className="block font-semibold text-[15px] mb-2">{t.countryLabel}</span>
            <select value={filters.country ?? ''} onChange={(e) => set({ country: e.target.value || undefined, cuisine: undefined })} className={box}>
              <option value="">{t.anyOption}</option>
              {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
            </select>
          </label>
        )}
        {cuisines.length > 1 && <Part title={t.cuisineLabel}>{cuisines.map((c) => <Chip key={c} on={filters.cuisine === c} onClick={() => pick('cuisine', c)}>{t.cuisine[c] ?? c}</Chip>)}</Part>}
        {!country && <Part title={t.courseLabel}>{COURSES.map((c) => <Chip key={c} on={filters.course === c} onClick={() => pick('course', c)}>{t.course[c]}</Chip>)}</Part>}
        <Part title={t.categoryLabel}>{(Object.keys(t.category) as Category[]).map((c) => <Chip key={c} on={filters.category === c} onClick={() => pick('category', c)}>{t.category[c]}</Chip>)}</Part>
        <Part title={t.totalTime}>{TIMES.map((m) => <Chip key={m} on={filters.maxMinutes === m} onClick={() => pick('maxMinutes', m)}>{fill(t.underMinutes, { time: formatMinutes(m, t) })}</Chip>)}</Part>
        <Part title={t.difficultyLabel}>{(Object.keys(t.difficulty) as Difficulty[]).map((d) => <Chip key={d} on={filters.difficulty === d} onClick={() => pick('difficulty', d)}>{t.difficulty[d]}</Chip>)}</Part>
        {pantry.items.length > 0 && (
          <Part title={t.pantryFilter}>
            <Chip on={filters.pantry === 'all'} onClick={() => pick('pantry', 'all')}>{t.pantryAll}</Chip>
            <Chip on={filters.pantry === 'near'} onClick={() => pick('pantry', 'near')}>{t.pantryNear}</Chip>
          </Part>
        )}
        <div>
          <Part title={t.withoutLabel}>
            {(Object.keys(t.allergen) as Allergen[]).map((a) => {
              const on = filters.without.includes(a);
              return <Chip key={a} on={on} onClick={() => set({ without: on ? filters.without.filter((x) => x !== a) : [...filters.without, a] })}>{t.allergen[a]}</Chip>;
            })}
          </Part>
          <p className="mt-2 text-[13px] text-muted leading-relaxed">{t.allergenNote}</p>
        </div>
      </div>
    </Dialog>
  );
}
