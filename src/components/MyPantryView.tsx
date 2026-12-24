import { useEffect, useMemo, useState } from 'react';
import { Archive, ChevronRight, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../appContext';
import { plain } from '../logic/filters';
import { getIngredient } from '../logic/ingredients';
import { PantryItem, pantryName } from '../logic/pantry';
import { fill } from '../utils/translations';
import { AmountFields, readAmount } from './AmountFields';
import { Dialog } from './Dialog';
import { IngredientIcon } from './IngredientIcon';
import { RecipeRow } from './RecipeCard';
import { btn, btnPrimary, Empty, Page, PageTitle, SearchField, SectionTitle } from './ui';

function EditItem({ item, onClose }: { item: PantryItem; onClose: () => void }) {
  const { t, lang, pantry, showToast } = useApp();
  const name = pantryName(item, lang);
  const [amount, setAmount] = useState(item.amount === null ? '' : String(item.amount));
  const [unit, setUnit] = useState(item.unit);
  // usePantry already shows a message when saving fails.
  const save = () => pantry.put([{ ...item, amount: readAmount(amount), unit }]).then(onClose, () => {});
  const remove = () => pantry.remove(item.id).then(() => {
    onClose();
    showToast(fill(t.itemRemoved, { name }), 'success', { label: t.undo, run: () => void pantry.restore(item) });
  }, () => {});
  return (
    <Dialog title={name} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-4">
        <AmountFields name={name} amount={amount} unit={unit} onAmount={setAmount} onUnit={setUnit} />
        <button type="submit" className={`${btnPrimary} w-full`}>{t.saveChanges}</button>
        <button type="button" onClick={() => void remove()} className={`${btn} w-full text-danger border border-line`}><Trash2 className="w-5 h-5" aria-hidden /> {t.removeFromPantry}</button>
      </form>
    </Dialog>
  );
}

const SHOWN = 5;

export function MyPantryView() {
  const { t, lang, pantry, recipes, matchOf, push, goTab } = useApp();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<PantryItem | null>(null);

  const q = plain(search.trim());
  const shown = pantry.items.filter((i) => {
    const known = getIngredient(i.id);
    return !q || plain(known ? `${known.name.ms} ${known.name.en}` : i.name ?? '').includes(q);
  });
  /** Every dish that uses something from the pantry, best match first. Five are shown, and Reload shows the next five. */
  const matching = useMemo(() => {
    if (!pantry.items.length) return [];
    return recipes
      .map((recipe) => ({ recipe, m: matchOf(recipe) }))
      .filter(({ m }) => m.have > 0)
      .sort((a, b) => b.m.have / b.m.total - a.m.have / a.m.total || b.m.have - a.m.have)
      .slice(0, SHOWN * 6)
      .map((x) => x.recipe);
  }, [recipes, matchOf, pantry.items]);
  const [group, setGroup] = useState(0);
  useEffect(() => setGroup(0), [pantry.items]);
  const groups = Math.ceil(matching.length / SHOWN);
  const best = matching.slice(group * SHOWN, (group + 1) * SHOWN);

  return (
    <Page>
      <PageTitle title={t.myPantry} sub={t.myPantrySub} />
      {pantry.ready && !pantry.items.length ? (
        <Empty Icon={Archive} title={t.emptyPantry} sub={t.emptyPantrySub}>
          <button type="button" onClick={() => push({ kind: 'add' })} className={btnPrimary}><Plus className="w-5 h-5" aria-hidden /> {t.addIngredient}</button>
        </Empty>
      ) : (
        <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
          <div>
            <div className="my-4"><SearchField value={search} onChange={setSearch} placeholder={t.pantrySearch} /></div>
            <section className="bg-sage rounded-2xl p-3.5">
              <div className="flex items-baseline justify-between px-0.5 mb-3">
                <h2 className="text-lg font-semibold">{t.myIngredients}</h2>
                <p className="text-sm text-brand-dark">{fill(t.itemsCount, { count: pantry.items.length })}</p>
              </div>
              {shown.length === 0 && <p role="status" className="text-sm pb-3">{t.noPantryMatch}</p>}
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] gap-2">
                {shown.map((item) => {
                  const name = pantryName(item, lang);
                  return (
                    <li key={item.id}>
                      <button type="button" onClick={() => setEditing(item)} aria-label={fill(t.editItem, { name })} className="w-full h-full min-h-16 bg-white rounded-xl pl-3 pr-2 py-2 flex items-center gap-2.5 text-left">
                        <span className="text-brand"><IngredientIcon id={item.id} /></span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[15px] font-semibold leading-snug break-words">{name}</span>
                          <span className="block text-[13px] text-muted">{item.amount === null ? t.noAmount : `${item.amount} ${t.unit[item.unit]}`}</span>
                        </span>
                        <Pencil className="w-4 h-4 text-muted shrink-0" aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={() => push({ kind: 'add' })} className={`${btnPrimary} w-full mt-3`}><Plus className="w-5 h-5" aria-hidden /> {t.addIngredient}</button>
            </section>
          </div>
          <section className="mt-6 lg:mt-4">
            <SectionTitle title={t.canMake} sub={t.canMakeSub} onSeeAll={best.length ? () => push({ kind: 'search', filters: { sort: 'pantry' } }) : undefined} onReload={groups > 1 ? () => setGroup((group + 1) % groups) : undefined} />
            {best.length ? <div className="grid grid-cols-1 gap-3 mt-3">{best.map((r) => <RecipeRow key={r.id} recipe={r} showMatch />)}</div> : <p className="py-4 text-[15px] text-muted">{t.noMatches}</p>}
          </section>
        </div>
      )}
      <button type="button" onClick={() => goTab('ai')} className="mt-6 w-full text-left bg-white border border-line rounded-2xl p-4 flex items-center gap-3.5 hover:bg-surface">
        <span className="w-11 h-11 shrink-0 rounded-xl bg-sage text-brand flex items-center justify-center"><Sparkles className="w-6 h-6" aria-hidden /></span>
        <span className="flex-1 min-w-0"><span className="block text-base font-semibold">{t.askAi}</span><span className="block text-sm text-muted leading-snug">{t.askAiSub}</span></span>
        <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
      </button>
      {editing && <EditItem item={editing} onClose={() => setEditing(null)} />}
    </Page>
  );
}
