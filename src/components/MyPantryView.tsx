import { useEffect, useMemo, useState } from 'react';
import { Archive, Check, ChevronRight, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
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
  const remove = () => pantry.remove([item.id]).then(() => {
    onClose();
    showToast(fill(t.itemRemoved, { name }), 'success', { label: t.undo, run: () => void pantry.restore([item]) });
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
  const { t, lang, pantry, recipes, matchOf, push, goTab, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<PantryItem | null>(null);
  /** Ids ticked for removal, or null when the cards open the amount window as usual. */
  const [picked, setPicked] = useState<string[] | null>(null);
  const toggle = (id: string) => setPicked((now) => now && (now.includes(id) ? now.filter((i) => i !== id) : [...now, id]));
  const removePicked = () => {
    const gone = pantry.items.filter((i) => picked?.includes(i.id));
    pantry.remove(gone.map((i) => i.id)).then(() => {
      setPicked(null);
      const text = gone.length === 1 ? fill(t.itemRemoved, { name: pantryName(gone[0], lang) }) : fill(t.itemsRemoved, { count: gone.length });
      showToast(text, 'success', { label: t.undo, run: () => void pantry.restore(gone) });
    }, () => {});
  };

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
              {picked && <p role="status" className="text-sm px-0.5 pb-3">{t.pickToRemove}</p>}
              {shown.length === 0 && <p role="status" className="text-sm pb-3">{t.noPantryMatch}</p>}
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(9rem,100%),1fr))] gap-2">
                {shown.map((item) => {
                  const name = pantryName(item, lang);
                  const ticked = !!picked?.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button type="button" onClick={() => (picked ? toggle(item.id) : setEditing(item))} aria-label={picked ? fill(t.removeIngredient, { name }) : fill(t.editItem, { name })} aria-pressed={picked ? ticked : undefined} className={`w-full h-full min-h-16 bg-white rounded-xl pl-3 pr-2 py-2 flex items-center gap-2.5 text-left ${ticked ? 'ring-2 ring-danger' : ''}`}>
                        <span className="text-brand"><IngredientIcon id={item.id} /></span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[15px] font-semibold leading-snug break-words">{name}</span>
                          <span className="block text-[13px] text-muted">{item.amount === null ? t.noAmount : `${item.amount} ${t.unit[item.unit]}`}</span>
                        </span>
                        {picked
                          ? <span className={`w-4 h-4 shrink-0 rounded border flex items-center justify-center ${ticked ? 'bg-danger border-danger text-white' : 'border-muted'}`}>{ticked && <Check className="w-3 h-3" aria-hidden />}</span>
                          : <Pencil className="w-4 h-4 text-muted shrink-0" aria-hidden />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2 mt-3">
                {picked ? (
                  <>
                    <button type="button" onClick={() => setPicked(null)} className={`${btn} bg-white border border-line`}>{t.cancel}</button>
                    <button type="button" disabled={!picked.length} onClick={removePicked} className={`${btn} bg-danger text-white disabled:opacity-50`}><Trash2 className="w-5 h-5" aria-hidden /> {picked.length ? fill(t.removePicked, { count: picked.length }) : t.deleteBtn}</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => push({ kind: 'add' })} className={`${btnPrimary} px-2!`}><Plus className="w-5 h-5 shrink-0" aria-hidden /> {t.addIngredient}</button>
                    <button type="button" onClick={() => setPicked([])} className={`${btn} px-2! bg-white text-danger border border-line`}><Trash2 className="w-5 h-5 shrink-0" aria-hidden /> {t.removeItems}</button>
                  </>
                )}
              </div>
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
