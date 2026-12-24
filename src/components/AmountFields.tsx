import { useApp } from '../appContext';
import { Unit, UNITS } from '../logic/ingredients';

/** Reads "1.5" and "1,5". Empty or not a number gives null, which means "no amount". */
export function readAmount(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() && Number.isFinite(n) && n > 0 ? Math.min(99999, Math.round(n * 100) / 100) : null;
}

export function AmountFields({ name, amount, unit, onAmount, onUnit }: { name: string; amount: string; unit: Unit; onAmount: (v: string) => void; onUnit: (u: Unit) => void }) {
  const { t } = useApp();
  const field = 'h-12 bg-white border border-line rounded-2xl px-3 text-base min-w-0';
  return (
    <div className="flex gap-2">
      <input type="text" inputMode="decimal" maxLength={8} value={amount} onChange={(e) => onAmount(e.target.value)} placeholder={t.amount} aria-label={`${t.amount}: ${name}`} className={`${field} flex-1 w-20`} />
      <select value={unit} onChange={(e) => onUnit(e.target.value as Unit)} aria-label={`${t.unitLabel}: ${name}`} className={`${field} flex-1`}>
        {UNITS.map((u) => <option key={u} value={u}>{t.unit[u].split('||')[0]}</option>)}
      </select>
    </div>
  );
}
