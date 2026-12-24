import { useMemo, useState } from 'react';
import { Check, Plus, Search, Sparkles } from 'lucide-react';
import { AddTo, useApp } from '../appContext';
import { nameKey } from '../data/db';
import { plain } from '../logic/filters';
import { getIngredient, Ingredient, INGREDIENT_GROUPS, IngredientGroup, INGREDIENTS, SUGGESTED, Unit } from '../logic/ingredients';
import { itemIdFor, Named } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { AmountFields, readAmount } from './AmountFields';
import { GroupIcon, IngredientIcon } from './IngredientIcon';
import { btnPrimary, Chips, Empty, Page, SearchField } from './ui';

interface Choice { name?: string; amount: string; unit: Unit }

/** The list to tick from. The pantry also asks for amounts. The AI page and the shopping list only need names. */
export function AddIngredientsView({ to }: { to: AddTo }) {
  const { t, lang, pantry, shopping, aiItems, setAiItems, openCart, pop, showToast } = useApp();
  const there = useMemo(() => new Set((to === 'pantry' ? pantry.items : to === 'shop' ? shopping.items : aiItems).map((i: Named) => i.id)), [to, pantry.items, shopping.items, aiItems]);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<IngredientGroup | 'suggested'>('suggested');
  const [chosen, setChosen] = useState<Map<string, Choice>>(new Map());
  const [busy, setBusy] = useState(false);

  const typed = search.trim();
  const list = useMemo<Ingredient[]>(() => {
    const q = plain(typed);
    // What is already there goes to the end.
    const order = (l: Ingredient[]) => [...l].sort((a, b) => Number(there.has(a.id)) - Number(there.has(b.id)));
    if (q) return INGREDIENTS.filter((i) => plain(`${i.name.ms} ${i.name.en} ${i.words.join(' ')}`).includes(q));
    if (group === 'suggested') return order(SUGGESTED.map((id) => getIngredient(id)!));
    return order(INGREDIENTS.filter((i) => i.group === group));
  }, [typed, group]);

  const edit = (id: string, choice: Choice | null) => setChosen((old) => {
    const next = new Map(old);
    if (choice) next.set(id, choice); else next.delete(id);
    return next;
  });
  // Something that is not on the list can still be added under the name the user typed.
  const ownId = nameKey(typed) ? itemIdFor(typed) : '';
  const canAddOwn = ownId.startsWith('own:') && !chosen.has(ownId) && !there.has(ownId);
  const own = [...chosen].filter(([id]) => id.startsWith('own:'));

  const close = () => { pop(); if (to === 'shop') openCart(); };
  const save = async () => {
    setBusy(true);
    const picked = [...chosen].map(([id, c]) => ({ id, ...(c.name ? { name: c.name } : {}) }));
    const undo = { label: t.undo, run: () => {} };
    try {
      if (to === 'pantry') {
        await pantry.put([...chosen].map(([id, c]) => ({ id, ...(c.name ? { name: c.name } : {}), amount: readAmount(c.amount), unit: c.unit })));
        undo.run = () => void pantry.remove(picked.map((i) => i.id)).catch(() => {});
      } else if (to === 'shop') {
        const before = shopping.items;
        shopping.add(picked);
        undo.run = () => shopping.set(before);
      } else {
        setAiItems((now) => [...now, ...picked.filter((x) => !now.some((i) => i.id === x.id))]);
        undo.run = () => setAiItems((now) => now.filter((i) => !picked.some((x) => x.id === i.id)));
      }
      haptic('success');
      showToast(fill({ pantry: t.itemsAdded, shop: t.itemsListed, ai: t.itemsChosen }[to], { count: chosen.size }), 'success', undo);
      close();
    } catch {
      setBusy(false);
    }
  };

  const row = (id: string, name: string, sub: string, unit: Unit, ownName?: string) => {
    const had = there.has(id);
    const choice = chosen.get(id);
    return (
      <li key={id} className={`border-[1.5px] rounded-3xl bg-white shadow-soft transition-colors ${choice ? 'border-brand' : 'border-transparent'}`}>
        <label className={`flex items-center gap-3 p-2.5 pr-4 min-h-16 ${had ? 'cursor-default opacity-70' : ''}`}>
          <span className="w-11 h-11 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><IngredientIcon id={id} /></span>
          <span className="flex-1 min-w-0"><span className="block text-base font-semibold leading-snug break-words">{name}</span><span className="block text-[13px] text-muted">{had ? t.alreadyAdded : sub}</span></span>
          {had ? <Check className="w-6 h-6 text-brand shrink-0" aria-hidden />
            : <input type="checkbox" checked={!!choice} onChange={() => { haptic('tick'); edit(id, choice ? null : { name: ownName, amount: '', unit }); }} className="w-6 h-6 shrink-0 accent-brand" />}
        </label>
        {choice && to === 'pantry' && <div className="px-3 pb-3 animate-rise"><AmountFields name={name} amount={choice.amount} unit={choice.unit} onAmount={(amount) => edit(id, { ...choice, amount })} onUnit={(u) => edit(id, { ...choice, unit: u })} /></div>}
      </li>
    );
  };

  return (
    <Page title={t.addIngredients} narrow noDock onBack={close} footer={
      <button type="button" disabled={!chosen.size || busy} onClick={() => void save()} className={`${btnPrimary} w-full`}>{chosen.size ? fill(t.addSelected, { count: chosen.size }) : t.selectFirst}</button>
    }>
      <h1 className="sr-only">{t.addIngredients}</h1>
      <SearchField value={search} onChange={setSearch} placeholder={t.ingredientSearch} />
      {!typed && (
        <div className="mt-3">
          <Chips<IngredientGroup | 'suggested'> label={t.categoryLabel} value={group} onChange={setGroup} options={[{ id: 'suggested', label: <><Sparkles className="w-4 h-4" aria-hidden /> {t.suggested}</> }, ...INGREDIENT_GROUPS.map((g) => ({ id: g, label: <><GroupIcon group={g} className="w-4 h-4" /> {t.ingredientGroup[g]}</> }))]} />
          <p className="mt-1.5 text-sm text-muted">{t.tickWhatYouHave[to]}</p>
        </div>
      )}
      {canAddOwn && (
        <button type="button" onClick={() => { edit(ownId, { name: typed.slice(0, 60), amount: '', unit: 'pcs' }); setSearch(''); }} className="mt-3 w-full text-left border-[1.5px] border-dashed border-brand rounded-3xl p-2.5 flex items-center gap-3">
          <span className="w-11 h-11 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><Plus className="w-6 h-6" aria-hidden /></span>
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
