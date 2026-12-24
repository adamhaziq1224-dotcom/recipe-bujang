import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronRight, CookingPot, Globe, Pencil, Plus, RefreshCw, ShoppingCart, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, getCountry } from '../data/countries';
import type { StoredRecipe } from '../data/types';
import { useLongPress } from '../logic/gestures';
import { getIngredient, INGREDIENT_GROUPS } from '../logic/ingredients';
import { isLow, missingItems, Named, PantryItem, pantryName, USUAL_LOW } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { AmountFields, readAmount } from './AmountFields';
import { Dialog } from './Dialog';
import { IngredientBar } from './IngredientBar';
import { IngredientIcon } from './IngredientIcon';
import { MatchCard } from './MatchCard';
import { MenuList } from './RecipeSheets';
import { SwipeRow } from './SwipeRow';
import { btn, btnOutline, btnPrimary, card, Chips, Empty, Flag, Page, PageTitle } from './ui';

function useAmountText() {
  const { t } = useApp();
  return (i: PantryItem) => (i.amount === null ? t.noAmount : `${i.amount} ${fill(t.unit[i.unit], { count: i.amount })}`);
}

function EditItem({ item, onClose, onRemove }: { item: PantryItem; onClose: () => void; onRemove: (items: PantryItem[]) => void }) {
  const { t, lang, pantry, showToast } = useApp();
  const name = pantryName(item, lang);
  const [amount, setAmount] = useState(item.amount === null ? '' : String(item.amount));
  const [unit, setUnit] = useState(item.unit);
  const [low, setLow] = useState(item.low === undefined ? '' : String(item.low));
  // usePantry already shows a message when saving fails.
  const save = () => {
    const level = low.trim() === '' ? undefined : low.trim() === '0' ? 0 : readAmount(low) ?? undefined;
    return pantry.put([{ ...item, amount: readAmount(amount), unit, low: level }]).then(() => {
      onClose();
      haptic('success');
      showToast(fill(t.itemUpdated, { name }), 'success', { label: t.undo, run: () => void pantry.put([item]).catch(() => {}) });
    }, () => {});
  };
  return (
    <Dialog title={name} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={(e) => { e.preventDefault(); void save(); }} className="space-y-4">
        <AmountFields name={name} amount={amount} unit={unit} onAmount={setAmount} onUnit={setUnit} />
        <label className="block">
          <span className="block text-[15px] font-semibold">{fill(t.warnAt, { unit: t.unit[unit].split('||')[0] })}</span>
          <input type="text" inputMode="decimal" maxLength={8} value={low} onChange={(e) => setLow(e.target.value)} placeholder={USUAL_LOW[unit] ? String(USUAL_LOW[unit]) : t.never} className="mt-1.5 w-full h-12 bg-white border border-line rounded-2xl px-3 text-base placeholder:text-muted" />
          <span className="block mt-1.5 text-[13px] text-muted">{t.warnHint}</span>
        </label>
        <button type="submit" className={`${btnPrimary} w-full`}>{t.saveChanges}</button>
        <button type="button" onClick={() => { onClose(); onRemove([item]); }} className={`${btn} w-full bg-white text-danger border border-line`}><Trash2 className="w-5 h-5" aria-hidden /> {t.removeFromPantry}</button>
      </form>
    </Dialog>
  );
}

function Row({ item, onEdit, onRemove, onMenu }: { item: PantryItem; onEdit: () => void; onRemove: () => void; onMenu: () => void }) {
  const { t, lang } = useApp();
  const amountText = useAmountText();
  const hold = useLongPress(onMenu);
  const name = pantryName(item, lang);
  return (
    <SwipeRow actions={[{ Icon: Pencil, label: t.edit, className: 'bg-brand', run: onEdit }, { Icon: Trash2, label: t.deleteBtn, className: 'bg-danger', run: onRemove }]}>
      <button type="button" {...hold} onClick={onEdit} aria-label={`${fill(t.editItem, { name })}, ${amountText(item)}${isLow(item) ? `, ${t.low}` : ''}`} className="still w-full min-h-16 px-3 py-2 flex items-center gap-3 text-left active:bg-surface">
        <span className="w-11 h-11 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><IngredientIcon id={item.id} /></span>
        <span className="flex-1 min-w-0"><span className="block text-base font-bold leading-snug break-words">{name}</span><span className="block text-[13px] text-muted">{amountText(item)}</span></span>
        {isLow(item) ? <span className="shrink-0 rounded-xl bg-warn-soft text-warn text-xs font-bold px-2.5 py-1.5">{t.low}</span> : <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />}
      </button>
    </SwipeRow>
  );
}

const FEW = 6;
const SHOWN = 5;
/** Recipes that need more than this many other ingredients are not suggested. */
const NEAR = 3;

export function MyPantryView() {
  const { t, lang, pantry, pantryUi, setPantryUi, shopping, recipes, matchOf, push, openCart, goTab, showToast } = useApp();
  const { manage, group, place } = pantryUi;
  const amountText = useAmountText();
  const [all, setAll] = useState(false);
  const [editing, setEditing] = useState<PantryItem | null>(null);
  const [menu, setMenu] = useState<PantryItem | null>(null);
  const [choosing, setChoosing] = useState(false);
  /** Ids ticked for removal, or null when the rows open the amount window as usual. */
  const [picked, setPicked] = useState<string[] | null>(null);

  const add = async (list: Named[]) => {
    const fresh = list.filter((i) => !pantry.has(i.id));
    if (!fresh.length) return showToast(t.alreadyListed);
    try {
      await pantry.put(fresh.map((i) => ({ ...i, amount: null, unit: getIngredient(i.id)?.unit ?? 'pcs' })));
    } catch {
      return;
    }
    showToast(fresh.length === 1 ? fill(t.itemAdded, { name: pantryName(fresh[0], lang) }) : fill(t.itemsAdded, { count: fresh.length }), 'success', { label: t.undo, run: () => void pantry.remove(fresh.map((i) => i.id)).catch(() => {}) });
  };
  const remove = (gone: PantryItem[]) => {
    pantry.remove(gone.map((i) => i.id)).then(() => {
      setPicked(null);
      haptic('success');
      const text = gone.length === 1 ? fill(t.itemRemoved, { name: pantryName(gone[0], lang) }) : fill(t.itemsRemoved, { count: gone.length });
      showToast(text, 'success', { label: t.undo, run: () => void pantry.restore(gone).catch(() => {}) });
    }, () => {});
  };

  const lowItems = pantry.items.filter(isLow);
  const inOrder = [...lowItems, ...pantry.items.filter((i) => !isLow(i))];
  const groupOf = (i: PantryItem) => getIngredient(i.id)?.group ?? 'own';
  const groups = [...INGREDIENT_GROUPS, 'own' as const].filter((g) => pantry.items.some((i) => groupOf(i) === g));
  const kind = group === 'all' || (group === 'low' ? lowItems.length > 0 : groups.includes(group)) ? group : 'all';
  const rows = pantry.items.filter((i) => kind === 'all' || (kind === 'low' ? isLow(i) : groupOf(i) === kind));

  // Every recipe that can be made now, or that needs at most a few more ingredients. Best first.
  const { ready, near } = useMemo(() => {
    const ready: StoredRecipe[] = [];
    const near: { r: StoredRecipe; need: number }[] = [];
    if (pantry.items.length) {
      for (const r of recipes) {
        const m = matchOf(r);
        if (!m.have) continue;
        if (!m.missing.length) ready.push(r);
        else if (m.missing.length <= NEAR) { const need = missingItems(r, m, pantry.items).length; if (need <= NEAR) near.push({ r, need }); }
      }
    }
    near.sort((a, b) => a.need - b.need || matchOf(b.r).have - matchOf(a.r).have);
    return { ready, near: near.map((x) => x.r) };
  }, [recipes, matchOf, pantry.items]);
  const here = (list: StoredRecipe[]) => (place === 'all' ? list : list.filter((r) => r.country === place));
  const readyHere = here(ready);
  const nearHere = here(near);

  /** Reload shows the next recipes, Show more adds to the ones on the screen. */
  const [from, setFrom] = useState(0);
  const [size, setSize] = useState(SHOWN);
  useEffect(() => { setFrom(0); setSize(SHOWN); }, [pantry.items, place]);
  const start = nearHere.length ? from % nearHere.length : 0;
  const nearShown = nearHere.slice(start, start + size);
  const reload = () => { haptic('tick'); setFrom(start + size >= nearHere.length ? 0 : start + size); };

  const placeName = place === 'all' ? t.allMatching : getCountry(place)!.name[lang];
  const placeButton = (
    <button type="button" onClick={() => setChoosing(true)} aria-haspopup="dialog" aria-label={`${t.chooseCountry}: ${placeName}`} className="min-h-11 max-w-[60%] pl-3 pr-2.5 rounded-2xl bg-white shadow-soft text-sm font-semibold flex items-center gap-2">
      {place === 'all' ? <Globe className="w-4 h-4 text-brand shrink-0" aria-hidden /> : <Flag country={getCountry(place)!} className="w-6 h-[18px]" />}
      <span className="truncate">{placeName}</span> <ChevronDown className="w-4 h-4 text-brand shrink-0" aria-hidden />
    </button>
  );
  const heading = (text: string) => <div className="mt-5 mb-2.5 flex flex-wrap items-center justify-between gap-2"><h2 className="text-[1.3rem] leading-tight font-bold tracking-[-0.02em]">{text}</h2>{placeButton}</div>;

  const cart = (
    <button type="button" onClick={() => { haptic('tick'); openCart(); }} aria-haspopup="dialog" aria-label={`${t.shoppingList} (${shopping.items.length})`} className="relative w-12 h-12 shrink-0 flex items-center justify-center">
      <ShoppingCart className="w-6 h-6" aria-hidden />
      {shopping.items.length > 0 && <span key={shopping.items.length} aria-hidden className="absolute top-0.5 right-0 min-w-5 h-5 px-1 rounded-full bg-sage text-brand-dark text-xs font-bold flex items-center justify-center ring-2 ring-brand animate-pop">{shopping.items.length}</span>}
    </button>
  );

  return (
    <Page heading={t.myPantry} actions={cart} onRefresh={async () => reload()}>
      <PageTitle title={t.myPantry} sub={t.myPantrySub} />
      <div className="mt-3"><IngredientBar to="pantry" items={pantry.items} onAdd={(l) => void add(l)} onList={() => push({ kind: 'add', to: 'pantry' })} onOwned={(id) => setEditing(pantry.items.find((i) => i.id === id) ?? null)} /></div>

      {pantry.ready && !pantry.items.length ? (
        <Empty Icon={CookingPot} title={t.emptyPantry} sub={t.emptyPantrySub}>
          <button type="button" onClick={() => push({ kind: 'add', to: 'pantry' })} className={btnPrimary}><Plus className="w-5 h-5" aria-hidden /> {t.addIngredients}</button>
        </Empty>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-3">
            <h2 className="text-[1.3rem] font-bold tracking-[-0.02em]">{t.myIngredients} ({pantry.items.length})</h2>
            <button type="button" aria-expanded={manage} onClick={() => { haptic('tick'); setPicked(null); setPantryUi({ manage: !manage, group: 'all' }); }} className="min-h-12 px-1 text-[15px] font-semibold text-brand">{manage ? t.done : t.manage}</button>
          </div>

          {manage ? (
            <div className="animate-rise">
              <Chips<typeof kind> label={t.categoryLabel} value={kind} onChange={(g) => setPantryUi({ group: g })} options={[
                { id: 'all', label: `${t.all} (${pantry.items.length})` },
                ...(lowItems.length ? [{ id: 'low' as const, label: `${t.low} (${lowItems.length})` }] : []),
                ...groups.map((g) => ({ id: g, label: `${g === 'own' ? t.otherSaved : t.ingredientGroup[g]} (${pantry.items.filter((i) => groupOf(i) === g).length})` })),
              ]} />
              <p role="status" className="text-sm text-muted my-2">{picked ? t.pickToRemove : t.swipeHint}</p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {rows.map((item) => {
                  const name = pantryName(item, lang);
                  return (
                    <li key={item.id}>
                      {picked ? (
                        <label className={`min-h-16 px-3 py-2 rounded-3xl bg-white shadow-soft flex items-center gap-3 border-[1.5px] ${picked.includes(item.id) ? 'border-danger' : 'border-transparent'}`}>
                          <span className="w-11 h-11 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><IngredientIcon id={item.id} /></span>
                          <span className="flex-1 min-w-0"><span className="block text-base font-bold leading-snug break-words">{name}</span><span className="block text-[13px] text-muted">{amountText(item)}</span></span>
                          <input type="checkbox" checked={picked.includes(item.id)} onChange={() => { haptic('tick'); setPicked(picked.includes(item.id) ? picked.filter((i) => i !== item.id) : [...picked, item.id]); }} aria-label={fill(t.removeIngredient, { name })} className="w-6 h-6 shrink-0 accent-danger" />
                        </label>
                      ) : <Row item={item} onEdit={() => setEditing(item)} onRemove={() => remove([item])} onMenu={() => setMenu(item)} />}
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex gap-2.5">
                {picked ? (
                  <>
                    <button type="button" onClick={() => setPicked(null)} className={`${btn} flex-1 bg-white border border-line`}>{t.cancel}</button>
                    <button type="button" disabled={!picked.length} onClick={() => remove(pantry.items.filter((i) => picked.includes(i.id)))} className={`${btn} flex-1 bg-danger text-white`}><Trash2 className="w-5 h-5" aria-hidden /> {picked.length ? fill(t.removePicked, { count: picked.length }) : t.deleteBtn}</button>
                  </>
                ) : <button type="button" onClick={() => setPicked([])} className={`${btn} w-full bg-white text-danger border border-line`}><Trash2 className="w-5 h-5" aria-hidden /> {t.removeItems}</button>}
              </div>
            </div>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {(all ? inOrder : inOrder.slice(0, FEW)).map((i) => (
                <li key={i.id} className="animate-chip max-w-full">
                  <button type="button" onClick={() => setEditing(i)} aria-label={`${fill(t.editItem, { name: pantryName(i, lang) })}, ${amountText(i)}${isLow(i) ? `, ${t.low}` : ''}`} className={`min-h-11 max-w-full px-3.5 rounded-2xl shadow-soft text-sm font-semibold inline-flex items-center gap-2 ${isLow(i) ? 'bg-warn-soft text-warn' : 'bg-white'}`}>
                    <span className="truncate">{pantryName(i, lang)}</span>{i.amount !== null && <span className={`text-[13px] font-medium shrink-0 ${isLow(i) ? '' : 'text-muted'}`}>{amountText(i)}</span>}
                  </button>
                </li>
              ))}
              {inOrder.length > FEW && <li><button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="min-h-11 px-2 text-sm font-semibold text-brand">{all ? t.showLess : `+${fill(t.countMore, { count: inOrder.length - FEW })}`}</button></li>}
            </ul>
          )}

          <div className="lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
            <section>
              {heading(`${t.cookNow} (${readyHere.length})`)}
              {readyHere.length ? <div className="space-y-3">{readyHere.slice(0, size).map((r) => <MatchCard key={r.id} recipe={r} />)}</div> : (
                <div className={`${card} p-4 text-[15px] text-muted leading-relaxed`}>
                  <p>{place === 'all' ? t.noneReadyAll : fill(t.noneReady, { country: placeName })}</p>
                  {place !== 'all' && ready.length + near.length > 0 && <button type="button" onClick={() => setPantryUi({ place: 'all' })} className="min-h-12 -mb-2 font-semibold text-brand flex items-center gap-1.5">{t.seeMatching} <ArrowRight className="w-4 h-4" aria-hidden /></button>}
                </div>
              )}
            </section>
            <section>
              {heading(t.almostReady)}
              {nearShown.length ? <div className="space-y-3">{nearShown.map((r) => <MatchCard key={r.id} recipe={r} />)}</div> : <p className={`${card} p-4 text-[15px] text-muted`}>{t.noMatches}</p>}
            </section>
          </div>
          {(nearHere.length > SHOWN || readyHere.length > size) && (
            <div className="mt-3 flex gap-2.5">
              {(start + size < nearHere.length || readyHere.length > size) && <button type="button" onClick={() => setSize(size + SHOWN)} className={`${btnOutline} flex-1 px-3!`}><Plus className="w-5 h-5" aria-hidden /> {t.showMore}</button>}
              {nearHere.length > size && <button type="button" onClick={reload} className={`${btnOutline} flex-1 px-3!`}><RefreshCw className="w-5 h-5" aria-hidden /> {t.refresh}</button>}
            </div>
          )}
        </>
      )}
      <button type="button" onClick={() => goTab('ai')} className={`${card} mt-5 w-full text-left p-4 flex items-center gap-3.5`}>
        <span className="w-11 h-11 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><Sparkles className="w-6 h-6" aria-hidden /></span>
        <span className="flex-1 min-w-0"><span className="block text-base font-bold">{t.askAi}</span><span className="block text-sm text-muted leading-snug">{t.askAiSub}</span></span>
        <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
      </button>

      {editing && <EditItem item={editing} onClose={() => setEditing(null)} onRemove={remove} />}
      {menu && (
        <Dialog title={pantryName(menu, lang)} closeLabel={t.close} onClose={() => setMenu(null)}>
          <MenuList items={[
            { Icon: Pencil, label: t.edit, run: () => { setEditing(menu); setMenu(null); } },
            { Icon: ShoppingCart, label: t.addToList, run: () => { setMenu(null); const before = shopping.items; const n = shopping.add([menu]).length; showToast(n ? fill(t.itemsListed, { count: n }) : t.alreadyListed, 'success', n ? { label: t.undo, run: () => shopping.set(before) } : undefined); } },
            { Icon: Check, label: t.selectSeveral, run: () => { setPicked([menu.id]); setMenu(null); } },
            { Icon: Trash2, label: t.removeFromPantry, danger: true, run: () => { remove([menu]); setMenu(null); } },
          ]} />
        </Dialog>
      )}
      {choosing && <PlacePicker ready={ready} near={near} onClose={() => setChoosing(false)} />}
    </Page>
  );
}

/** Only the countries that fit what is in the pantry. Malaysia is always there, because the page starts with it. */
function PlacePicker({ ready, near, onClose }: { ready: StoredRecipe[]; near: StoredRecipe[]; onClose: () => void }) {
  const { t, lang, pantryUi, setPantryUi } = useApp();
  const tally = (list: StoredRecipe[]) => list.reduce((m, r) => m.set(r.country, (m.get(r.country) ?? 0) + 1), new Map<string, number>());
  const now = tally(ready);
  const soon = tally(near);
  const listed = COUNTRIES.filter((c) => c.id !== 'MY' && (now.has(c.id) || soon.has(c.id) || c.id === pantryUi.place))
    .sort((a, b) => (now.get(b.id) ?? 0) - (now.get(a.id) ?? 0) || (soon.get(b.id) ?? 0) - (soon.get(a.id) ?? 0) || a.name[lang].localeCompare(b.name[lang]));
  const row = (id: string, name: string, icon: React.ReactNode, a: number, b: number) => (
    <li key={id}>
      <button type="button" aria-pressed={pantryUi.place === id} onClick={() => { haptic('select'); setPantryUi({ place: id }); onClose(); }} className="still w-full min-h-14 flex items-center gap-3.5 text-left">
        {icon} <span className="flex-1 min-w-0 text-base font-semibold">{name}</span>
        <span className="text-[13px] text-muted shrink-0">{a > 0 && <b className="text-brand font-semibold">{fill(t.countReady, { count: a })}</b>}{a > 0 && b > 0 && ' · '}{b > 0 && fill(t.countAlmost, { count: b })}{!a && !b && t.noMatchHere}</span>
        {pantryUi.place === id && <Check className="w-5 h-5 text-brand shrink-0" aria-hidden />}
      </button>
    </li>
  );
  return (
    <Dialog title={t.chooseCountry} closeLabel={t.close} onClose={onClose}>
      <p className="text-sm text-muted mb-3">{t.onlyMatching}</p>
      <ul className="bg-white rounded-3xl shadow-soft px-4 divide-y divide-line">
        {row('MY', getCountry('MY')!.name[lang], <Flag country={getCountry('MY')!} />, now.get('MY') ?? 0, soon.get('MY') ?? 0)}
        {row('all', t.allMatching, <Globe className="w-6 h-6 mx-1 text-brand" aria-hidden />, ready.length, near.length)}
        {listed.map((c) => row(c.id, c.name[lang], <Flag country={c} />, now.get(c.id) ?? 0, soon.get(c.id) ?? 0))}
      </ul>
    </Dialog>
  );
}
