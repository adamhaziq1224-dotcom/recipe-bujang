import { useMemo, useState } from 'react';
import { Check, Plus, Search } from 'lucide-react';
import { AddTo, useApp } from '../appContext';
import { plain } from '../logic/filters';
import { INGREDIENTS } from '../logic/ingredients';
import { Named, pantryName, readTyped } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { btnPrimary } from './ui';

interface Props {
  to: AddTo;
  /** What is already on this list. */
  items: Named[];
  onAdd: (items: Named[]) => void;
  /** Opens the list of ingredients by type. */
  onList: () => void;
  /** Tapping something that is already there. Without it, those are left out of the suggestions. */
  onOwned?: (id: string) => void;
}

/** A box to type in, and a separate button that opens the list to tick from. The same on every page that collects ingredients. */
export function IngredientBar({ to, items, onAdd, onList, onOwned }: Props) {
  const { t, lang } = useApp();
  const [text, setText] = useState('');
  const word = plain(text.split(',').pop()!.trim());
  const { mine, fresh, exact } = useMemo(() => {
    if (word.length < 2) return { mine: [], fresh: [], exact: false };
    const at = (n: string) => plain(n).indexOf(word);
    const own = items.filter((i) => at(pantryName(i, lang)) >= 0);
    const found = INGREDIENTS.filter((i) => at(i.name[lang]) >= 0).sort((a, b) => at(a.name[lang]) - at(b.name[lang]) || a.name[lang].length - b.name[lang].length);
    return {
      mine: own.slice(0, 2),
      fresh: found.filter((i) => !items.some((x) => x.id === i.id)).slice(0, 4),
      exact: [...own.map((i) => pantryName(i, lang)), ...found.map((i) => i.name[lang])].some((n) => plain(n) === word),
    };
  }, [word, items, lang]);

  const add = (list: Named[]) => {
    if (!list.length) return;
    haptic('success');
    onAdd(list);
    setText('');
  };
  const chip = 'animate-chip min-h-11 px-3.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-1.5 text-left max-w-full';
  const typed = text.trim();
  return (
    <div>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(readTyped(text)); }}>
        <label className="flex-1 min-w-0 h-13 bg-white border border-line rounded-2xl pl-3.5 pr-2 flex items-center gap-2.5 text-muted focus-within:border-brand transition-colors">
          <Search className="w-5 h-5 shrink-0" aria-hidden />
          <input type="text" value={text} maxLength={200} enterKeyHint="done" autoComplete="off" onChange={(e) => setText(e.target.value)} placeholder={t.searchOrType} aria-label={t.searchOrType} className="flex-1 min-w-0 h-full bg-transparent text-base text-ink placeholder:text-muted outline-none" />
        </label>
        <button type="button" onClick={onList} aria-haspopup="true" aria-label={t.openList} className={`${btnPrimary} h-13 pl-3.5! pr-4!`}><Plus className="w-5 h-5" aria-hidden /> {t.addBtn}</button>
      </form>
      {typed && (
        <div role="group" aria-label={t.suggested} className="flex flex-wrap gap-2 mt-2.5">
          {onOwned && mine.map((i) => <button key={i.id} type="button" onClick={() => onOwned(i.id)} aria-label={fill(t.editItem, { name: pantryName(i, lang) })} className={`${chip} bg-sage text-brand-dark`}><Check className="w-4 h-4 shrink-0" aria-hidden /> {pantryName(i, lang)}</button>)}
          {fresh.map((i) => <button key={i.id} type="button" onClick={() => add([...readTyped(text.split(',').slice(0, -1).join(',')), { id: i.id }])} className={`${chip} bg-white border border-line`}><Plus className="w-4 h-4 shrink-0 text-brand" aria-hidden /> {i.name[lang]}</button>)}
          {(!exact || text.includes(',')) && <button type="button" onClick={() => add(readTyped(text))} className={`${chip} border-[1.5px] border-dashed border-brand text-brand`}><Plus className="w-4 h-4 shrink-0" aria-hidden /> <span className="truncate">{fill(t.addOwn, { name: typed })}</span></button>}
        </div>
      )}
      {to !== 'pantry' && !typed && <p className="mt-1.5 px-0.5 text-[13px] text-muted">{t.commaHint}</p>}
    </div>
  );
}
