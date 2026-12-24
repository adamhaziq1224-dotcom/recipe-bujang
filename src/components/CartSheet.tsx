import { Check, PackagePlus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useApp } from '../appContext';
import { getIngredient } from '../logic/ingredients';
import { isLow, Named, pantryName } from '../logic/pantry';
import type { ShopItem } from '../logic/shopping';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { Dialog } from './Dialog';
import { IngredientBar } from './IngredientBar';
import { btn, btnPrimary, btnSoft } from './ui';

/** The shopping list. Ticking only crosses an item out. It goes to the pantry when the user confirms. */
export function CartSheet({ onClose }: { onClose: () => void }) {
  const { t, lang, shopping, pantry, push, showToast } = useApp();
  const { items } = shopping;
  const done = items.filter((i) => i.done);
  const low = pantry.items.filter((i) => isLow(i) && !shopping.has(i.id));

  const add = (list: Named[]) => {
    const fresh = shopping.add(list);
    if (!fresh.length) showToast(t.alreadyListed);
  };
  const undoTo = (before: ShopItem[]) => () => shopping.set(before);
  const move = async (gone: ShopItem[]) => {
    const before = items;
    // Something that is already at home keeps its amount.
    const fresh = gone.filter((i) => !pantry.has(i.id));
    try {
      await pantry.put(fresh.map(({ id, name, names }) => ({ id, name, names, amount: null, unit: getIngredient(id)?.unit ?? 'pcs' })));
    } catch {
      return; // usePantry already shows a message.
    }
    shopping.set(items.filter((i) => !gone.includes(i)));
    haptic('success');
    showToast(gone.length === 1 ? fill(t.boughtOne, { name: pantryName(gone[0], lang) }) : fill(t.boughtMany, { count: gone.length }), 'success', {
      label: t.undo, run: () => { undoTo(before)(); void pantry.remove(fresh.map((i) => i.id)).catch(() => {}); },
    });
  };
  const remove = (item: ShopItem) => {
    const before = items;
    shopping.set(items.filter((i) => i !== item));
    showToast(fill(t.unlisted, { name: pantryName(item, lang) }), 'success', { label: t.undo, run: undoTo(before) });
  };
  const clear = () => {
    const before = items;
    shopping.set([]);
    showToast(t.listCleared, 'success', { label: t.undo, run: undoTo(before) });
  };

  return (
    <Dialog title={`${t.shoppingList} (${items.length})`} closeLabel={t.close} onClose={onClose}>
      <IngredientBar to="shop" items={items} onAdd={add} onList={() => { onClose(); push({ kind: 'add', to: 'shop' }); }} />
      {low.length > 0 && (
        <div className="mt-3">
          <p className="text-[13px] font-medium text-muted mb-1.5">{t.runningLow}</p>
          <div className="flex flex-wrap gap-2">{low.map((i) => <button key={i.id} type="button" onClick={() => add([i])} className="min-h-11 px-3.5 rounded-2xl bg-warn-soft text-warn text-sm font-semibold inline-flex items-center gap-1.5"><Plus className="w-4 h-4" aria-hidden /> {pantryName(i, lang)}</button>)}</div>
        </div>
      )}
      {items.length ? (
        <>
          <div className="mt-4 bg-sage rounded-3xl px-4 pt-3 pb-1.5 text-brand-dark">
            <p className="text-[13px]">{t.shoppingHint}</p>
            <ul className="divide-y divide-brand/12">
              {items.map((item) => (
                <li key={item.id} className="flex items-center animate-rise">
                  <label className="flex-1 min-w-0 min-h-13 flex items-center gap-3 font-semibold text-base">
                    <input type="checkbox" checked={item.done} onChange={() => { haptic('select'); shopping.toggle(item.id); }} className="peer sr-only" />
                    <span aria-hidden className={`w-6 h-6 shrink-0 rounded-lg border-2 border-brand flex items-center justify-center text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${item.done ? 'bg-brand animate-pop' : 'bg-white'}`}>{item.done && <Check className="w-4 h-4" strokeWidth={3} />}</span>
                    <span className={`min-w-0 break-words transition-opacity ${item.done ? 'line-through decoration-2 opacity-60' : ''}`}>{pantryName(item, lang)}</span>
                  </label>
                  <button type="button" onClick={() => remove(item)} aria-label={fill(t.removeIngredient, { name: pantryName(item, lang) })} className="w-12 h-12 -mr-2.5 shrink-0 flex items-center justify-center"><X className="w-5 h-5" aria-hidden /></button>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" disabled={!done.length} onClick={() => void move(done)} className={`${btnPrimary} w-full mt-3`}><Check className="w-5 h-5 shrink-0" aria-hidden /> {done.length ? fill(t.confirmBought, { count: done.length }) : t.tickFirst}</button>
          <div className="mt-2.5 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => void move(items)} className={`${btnSoft} flex-1 px-3! whitespace-nowrap`}><PackagePlus className="w-5 h-5" aria-hidden /> {t.addAll}</button>
            <button type="button" onClick={clear} className={`${btn} flex-1 px-3! whitespace-nowrap bg-white text-danger border border-line`}><Trash2 className="w-5 h-5" aria-hidden /> {t.clearList}</button>
          </div>
        </>
      ) : (
        <div className="py-8 text-center">
          <span className="w-16 h-16 mx-auto rounded-full bg-sage text-brand flex items-center justify-center"><ShoppingCart className="w-7 h-7" aria-hidden /></span>
          <p className="mt-3 text-lg font-bold">{t.listEmpty}</p>
          <p className="mt-1 text-[15px] text-muted leading-relaxed">{t.listEmptySub}</p>
        </div>
      )}
    </Dialog>
  );
}
