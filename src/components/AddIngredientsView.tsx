import { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { useApp } from '../appContext';
import { nameKey } from '../data/db';
import { plain } from '../logic/filters';
import { getIngredient, Ingredient, INGREDIENT_GROUPS, IngredientGroup, INGREDIENTS, SUGGESTED, Unit } from '../logic/ingredients';
import { itemIdFor } from '../logic/pantry';
import { fill } from '../utils/translations';
import { AmountFields, readAmount } from './AmountFields';
import { IngredientIcon } from './IngredientIcon';
import { btnPrimary, Chips, Empty, Page, SearchField } from './ui';

interface Choice { name?: string; amount: string; unit: Unit }

export function AddIngredientsView() {
  const { t, lang, pantry, pop, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<IngredientGroup | 'suggested'>('suggested');
  const [chosen, setChosen] = useState<Map<string, Choice>>(new Map());
  const [busy, setBusy] = useState(false);

  const typed = search.trim();
  const list = useMemo<Ingredient[]>(() => {
    const q = plain(typed);
    if (q) return INGREDIENTS.filter((i) => plain(`${i.name.ms} ${i.name.en} ${i.words.join(' ')}`).includes(q));
    if (group === 'suggested') return SUGGESTED.map((id) => getIngredient(id)!);
    return INGREDIENTS.filter((i) => i.group === group);
  }, [typed, group]);

  const edit = (id: string, choice: Choice | null) => setChosen((old) => {
    const next = new Map(old);
    if (choice) next.set(id, choice); else next.delete(id);
    return next;
  });
  // Something that is not on the list can still be added under the name the user typed.
  const ownId = nameKey(typed) ? itemIdFor(typed) : '';
  const canAddOwn = ownId.startsWith('own:') && !chosen.has(ownId) && !pantry.has(ownId);
  const own = [...chosen].filter(([id]) => id.startsWith('own:'));

  const save = async () => {
    setBusy(true);
    try {
      await pantry.put([...chosen].map(([id, c]) => ({ id, ...(c.name ? { name: c.name } : {}), amount: readAmount(c.amount), unit: c.unit })));
      showToast(fill(t.itemsAdded, { count: chosen.size }));
      pop();
    } catch {
      setBusy(false);
    }
  };

  const row = (id: string, name: string, sub: string, unit: Unit, ownName?: string) => {
    const there = pantry.has(id);
    const choice = chosen.get(id);
    return (
      <li key={id} className={`border rounded-2xl ${choice ? 'border-brand bg-surface' : 'border-line bg-white'}`}>
        <label className={`flex items-center gap-3 p-3 min-h-16 ${there ? 'cursor-default' : ''}`}>
          <span className="w-11 h-11 shrink-0 rounded-xl bg-sage text-brand flex items-center justify-center"><IngredientIcon id={id} /></span>
          <span className="flex-1 min-w-0"><span className="block text-base font-semibold leading-snug break-words">{name}</span><span className="block text-[13px] text-muted">{there ? t.alreadyIn : sub}</span></span>
          {there ? <Check className="w-6 h-6 text-brand shrink-0" aria-hidden />
            : <input type="checkbox" checked={!!choice} onChange={() => edit(id, choice ? null : { name: ownName, amount: '', unit })} className="w-6 h-6 shrink-0 accent-brand" />}
        </label>
        {choice && <div className="px-3 pb-3"><AmountFields name={name} amount={choice.amount} unit={choice.unit} onAmount={(amount) => edit(id, { ...choice, amount })} onUnit={(u) => edit(id, { ...choice, unit: u })} /></div>}
      </li>
    );
  };

  return (
    <Page title={t.addIngredients} narrow footer={
      <button type="button" disabled={!chosen.size || busy} onClick={() => void save()} className={`${btnPrimary} w-full`}>{chosen.size ? fill(t.addSelected, { count: chosen.size }) : t.selectFirst}</button>
    }>
      <h1 className="sr-only">{t.addIngredients}</h1>
      <SearchField value={search} onChange={setSearch} placeholder={t.ingredientSearch} />
      {!typed && (
        <div className="mt-3">
          <Chips<IngredientGroup | 'suggested'> label={t.categoryLabel} value={group} onChange={setGroup} options={[{ id: 'suggested', label: t.suggested }, ...INGREDIENT_GROUPS.map((g) => ({ id: g, label: t.ingredientGroup[g] }))]} />
          <p className="mt-2 text-[15px] text-muted">{t.suggestedSub}</p>
        </div>
      )}
      {canAddOwn && (
        <button type="button" onClick={() => { edit(ownId, { name: typed.slice(0, 60), amount: '', unit: 'pcs' }); setSearch(''); }} className="mt-3 w-full text-left border border-dashed border-brand rounded-2xl p-3 flex items-center gap-3">
          <span className="w-11 h-11 shrink-0 rounded-xl bg-sage text-brand flex items-center justify-center"><Plus className="w-6 h-6" aria-hidden /></span>
          <span className="min-w-0"><span className="block text-base font-semibold break-words">{fill(t.addOwn, { name: typed.slice(0, 60) })}</span><span className="block text-[13px] text-muted">{t.addOwnSub}</span></span>
        </button>
      )}
      <ul className="mt-3 grid grid-cols-1 gap-2.5">
        {!typed && own.map(([id, c]) => row(id, c.name!, t.addOwnSub, c.unit, c.name))}
        {list.map((i) => row(i.id, i.name[lang], t.ingredientGroup[i.group], i.unit))}
      </ul>
      {!list.length && !canAddOwn && <Empty Icon={Search} title={t.noIngredientFound} />}
    </Page>
  );
}
