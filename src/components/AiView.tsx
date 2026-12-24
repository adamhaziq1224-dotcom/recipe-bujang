import { useEffect, useRef, useState } from 'react';
import { Archive, Bookmark, ChartNoAxesColumnIncreasing, Clock, Info, Plus, Sparkles, X } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES, getCountry } from '../data/countries';
import { pantryName } from '../logic/pantry';
import { apiUrl, ServerNotConfiguredError } from '../native/api';
import { fill, Language, TRANSLATIONS } from '../utils/translations';
import { btnOutline, btnPrimary, btnSoft, Page, PageTitle } from './ui';

interface AiRecipe {
  title: string;
  cooking_time: string;
  difficulty: string;
  ingredients: string[];
  steps: string[];
}

/** An error whose message is already in the user's language. */
class ShownError extends Error {}

async function generateRecipe(ingredientsText: string, countryName: string, lang: Language): Promise<AiRecipe> {
  const t = TRANSLATIONS[lang];
  try {
    const res = await fetch(apiUrl('/api/generate-recipe'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(90_000),
      body: JSON.stringify({ ingredientsText, countryName, lang }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new ShownError(data?.error || t.aiFailed);
    if (!data?.title || !Array.isArray(data.ingredients) || !Array.isArray(data.steps)) throw new ShownError(t.aiFailed);
    return data;
  } catch (error: any) {
    if (error instanceof ShownError) throw error;
    console.error('AI recipe failed:', error);
    if (error instanceof ServerNotConfiguredError) throw new ShownError(t.aiServerMissing);
    throw new ShownError(error?.name === 'TimeoutError' ? t.aiTimeout : t.aiFailed);
  }
}

/** `main` is the page in the bottom menu. Without it, the page is opened from a country and has a back button. */
export function AiView({ country: first, main }: { country?: string; main?: boolean }) {
  const { t, lang, pantry, saveText, showToast } = useApp();
  const [countryId, setCountryId] = useState(first ?? 'MY');
  const country = getCountry(countryId) ?? COUNTRIES[0];
  const name = country.name[lang];
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ recipe: AiRecipe; countryId: string } | null>(null);
  const box = useRef<HTMLElement>(null);
  useEffect(() => box.current?.scrollIntoView({ block: 'start' }), [result]);
  const home = pantry.items.map((i) => pantryName(i, lang)).filter((n) => !chosen.includes(n));

  const typed = () => text.split(',').map((s) => s.trim()).filter(Boolean);
  const add = () => {
    setChosen((list) => [...new Set([...list, ...typed()])]);
    setText('');
  };

  const generate = async () => {
    const all = [...new Set([...chosen, ...typed()])];
    if (!all.length) return;
    setBusy(true);
    try {
      setResult({ recipe: await generateRecipe(all.join(', '), name, lang), countryId: country.id });
    } catch (error: any) {
      showToast(error.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!result) return;
    const { recipe } = result;
    const from = getCountry(result.countryId)!.name[lang];
    return saveText({
      title: recipe.title,
      description: fill(t.aiSavedAbout, { country: from }),
      cuisineType: 'Bujang AI',
      country: from,
      category: 'Bujang AI',
      prepTime: recipe.cooking_time,
      difficulty: recipe.difficulty,
      ingredients: recipe.ingredients,
      instructions: recipe.steps,
    });
  };

  return (
    <Page title={main ? undefined : t.tabAi} narrow>
      <PageTitle title={main ? t.tabAi : t.askAi} sub={t.pantrySubtitle} />
      <form className="flex gap-2 mt-4" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.inputPlaceholder} aria-label={t.pantrySubtitle} className="flex-1 min-w-0 h-12 bg-surface border border-line rounded-[14px] px-4 text-base placeholder:text-muted" />
        <button type="submit" className={btnSoft}>{t.addBtn}</button>
      </form>
      {home.length > 0 && <button type="button" onClick={() => setChosen([...chosen, ...home])} className={`${btnOutline} w-full mt-3`}><Archive className="w-5 h-5" aria-hidden /> {t.usePantry}</button>}

      <div className="mt-5">
        <div className="flex justify-between items-center min-h-12">
          <h2 className="text-base font-semibold">{fill(t.yourIngredients, { count: chosen.length })}</h2>
          {chosen.length > 0 && <button type="button" onClick={() => setChosen([])} className="text-sm text-brand font-medium min-h-12 px-2">{t.clearAll}</button>}
        </div>
        {chosen.length === 0 ? <p className="text-sm text-muted">{t.noIngredientsYet}</p> : (
          <ul className="flex flex-wrap gap-2">
            {chosen.map((item) => (
              <li key={item} className="bg-sage text-brand-dark pl-4 rounded-xl text-sm font-medium flex items-center">
                {item}
                <button type="button" onClick={() => setChosen(chosen.filter((x) => x !== item))} aria-label={fill(t.removeIngredient, { name: item })} className="w-11 h-12 flex items-center justify-center"><X className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-5 pt-5 border-t border-line space-y-4">
        <label className="block text-[15px] font-semibold">
          <span className="block mb-2">{t.countryStyle}</span>
          <select value={country.id} onChange={(e) => setCountryId(e.target.value)} className="w-full h-12 bg-surface border border-line rounded-xl px-3 text-base font-normal">
            {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.name[lang]}</option>)}
          </select>
        </label>
        <div>
          <p className="text-sm text-muted mb-2">{fill(t.recommendedIngredients, { country: name })} {t.tapToAdd}</p>
          <div className="flex flex-wrap gap-2">
            {country.pantry[lang].filter((item) => !chosen.includes(item)).map((item) => (
              <button key={item} type="button" onClick={() => setChosen([...chosen, item])} className="min-h-12 text-sm px-3.5 rounded-xl border border-line bg-white flex items-center gap-1.5"><Plus className="w-4 h-4" aria-hidden /> {item}</button>
            ))}
          </div>
        </div>
      </div>

      <button type="button" onClick={generate} disabled={busy || (!text.trim() && !chosen.length)} className={`${btnPrimary} w-full mt-6`}>
        <Sparkles className={`h-5 w-5 ${busy ? 'animate-pulse' : ''}`} aria-hidden /> {fill(busy ? t.generatingAI : t.generateAIBtn, { country: name })}
      </button>

      {result && (
        <section ref={box} className="mt-6 pt-6 border-t border-line space-y-5" aria-live="polite">
          <div>
            <p className="text-sm font-medium text-brand">{t.generatedByAI}</p>
            <h2 className="text-2xl font-bold tracking-tight mt-1 leading-tight">{result.recipe.title}</h2>
            <p className="mt-2 text-sm text-muted flex flex-wrap gap-x-4 gap-y-1">
              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden /> {result.recipe.cooking_time}</span>
              <span className="flex items-center gap-1.5"><ChartNoAxesColumnIncreasing className="w-4 h-4" aria-hidden /> {result.recipe.difficulty}</span>
            </p>
          </div>
          <p className="flex gap-2 text-sm bg-surface border border-line rounded-xl p-3.5"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {t.aiCaution}</p>
          <div>
            <h3 className="text-lg font-semibold">{t.ingredientsHeading}</h3>
            <ul className="divide-y divide-line">{result.recipe.ingredients.map((x, i) => <li key={i} className="py-2.5 text-[15px]">{x}</li>)}</ul>
          </div>
          <div>
            <h3 className="text-lg font-semibold">{t.stepsHeading}</h3>
            <ol className="divide-y divide-line">{result.recipe.steps.map((x, i) => <li key={i} className="flex gap-3.5 py-3.5 text-base leading-relaxed"><span className="w-8 h-8 shrink-0 rounded-full bg-sage text-brand-dark font-semibold text-sm flex items-center justify-center">{i + 1}</span>{x}</li>)}</ol>
          </div>
          <button type="button" onClick={save} className={`${btnPrimary} w-full`}><Bookmark className="w-5 h-5" aria-hidden /> {t.saveToListBtn}</button>
        </section>
      )}
    </Page>
  );
}
