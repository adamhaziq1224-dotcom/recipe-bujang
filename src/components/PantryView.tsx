import { useState } from 'react';
import { CheckCircle2, ChefHat, Clock, Info, Plus, Sparkles, X } from 'lucide-react';
import { COUNTRIES, getCountry } from '../data/countries';
import type { SavedRecipeInput } from '../firebase';
import { apiUrl, ServerNotConfiguredError } from '../native/api';
import { fill, Language, TRANSLATIONS } from '../utils/translations';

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

interface Props {
  lang: Language;
  countryId: string;
  onCountryChange: (id: string) => void;
  onSave: (recipe: SavedRecipeInput) => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

export function PantryView({ lang, countryId, onCountryChange, onSave, showToast }: Props) {
  const t = TRANSLATIONS[lang];
  const country = getCountry(countryId) ?? COUNTRIES[0];
  const name = country.name[lang];
  const [text, setText] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ recipe: AiRecipe; countryId: string } | null>(null);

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
    return onSave({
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
    <div className="h-full overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 pb-24 items-start">
        <section className="bg-white p-6 md:p-8 rounded-[32px] border border-[#e5e5df] shadow-sm space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 shrink-0 bg-[#5a5a40] rounded-2xl flex items-center justify-center"><Sparkles className="h-6 w-6 text-amber-300" aria-hidden /></div>
            <div>
              <h2 className="text-2xl font-serif font-bold italic text-[#3a3a2a]">{t.pantryTitle}</h2>
              <p className="text-sm text-[#5c5c4e]">{t.pantrySubtitle}</p>
            </div>
          </div>

          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); add(); }}>
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder={t.inputPlaceholder} aria-label={t.pantrySubtitle}
              className="flex-1 min-w-0 bg-[#f8f8f5] border border-[#d9d9d0] rounded-2xl px-5 py-3.5 text-base focus:outline-none focus:ring-2 focus:ring-[#5a5a40]" />
            <button type="submit" className="bg-[#5a5a40] text-white px-5 rounded-2xl font-bold cursor-pointer">{t.addBtn}</button>
          </form>

          <div>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-sm font-bold text-[#5a5a40]">{fill(t.yourIngredients, { count: chosen.length })}</h3>
              {chosen.length > 0 && <button type="button" onClick={() => setChosen([])} className="text-sm text-red-700 font-bold py-1 cursor-pointer">{t.clearAll}</button>}
            </div>
            {chosen.length === 0 ? (
              <p className="text-sm text-[#6e6e62]">{t.noIngredientsYet}</p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {chosen.map((item) => (
                  <li key={item} className="bg-[#f0f0e8] text-[#5a5a40] border border-[#e5e5df] pl-3.5 rounded-xl text-sm font-medium flex items-center">
                    {item}
                    <button type="button" onClick={() => setChosen(chosen.filter((x) => x !== item))} aria-label={fill(t.removeIngredient, { name: item })} className="p-2.5 cursor-pointer"><X className="h-4 w-4" aria-hidden /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-[#e5e5df] pt-5 space-y-4">
            <label className="flex items-center justify-between gap-3 text-sm font-bold text-[#5a5a40]">
              {t.countryStyle}
              <select value={country.id} onChange={(e) => onCountryChange(e.target.value)} className="min-w-0 bg-[#f5f5f0] border border-[#d9d9d0] rounded-xl px-3 py-2.5 text-[#3a3a2a] cursor-pointer">
                {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.flag} {c.name[lang]}</option>)}
              </select>
            </label>
            <div>
              <p className="text-sm text-[#5c5c4e] mb-2"><strong>{fill(t.recommendedIngredients, { country: name })}</strong> {t.tapToAdd}</p>
              <div className="flex flex-wrap gap-2">
                {country.pantry[lang].map((item) => {
                  const added = chosen.includes(item);
                  return (
                    <button key={item} type="button" disabled={added} onClick={() => setChosen([...chosen, item])}
                      className={`text-sm px-3.5 py-2 rounded-full border flex items-center gap-1.5 ${added ? 'bg-green-100 text-green-800 border-green-200' : 'bg-white text-[#5a5a40] border-[#d9d9d0] cursor-pointer'}`}>
                      {added ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden /> : <Plus className="w-3.5 h-3.5" aria-hidden />} {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button type="button" onClick={generate} disabled={busy || (!text.trim() && !chosen.length)} className="w-full bg-[#2d2d2a] text-white py-4 px-4 rounded-2xl font-bold flex items-center justify-center gap-3 disabled:opacity-60 cursor-pointer disabled:cursor-default">
            <Sparkles className={`h-5 w-5 text-yellow-400 ${busy ? 'animate-pulse' : ''}`} aria-hidden />
            {fill(busy ? t.generatingAI : t.generateAIBtn, { country: name })}
          </button>
        </section>

        {result ? (
          <section className="bg-white rounded-[32px] shadow-sm border border-[#e5e5df] overflow-hidden" aria-live="polite">
            <div className="p-6 md:p-8 space-y-6">
              <div>
                <p className="text-sm font-bold text-[#5a5a40]">{t.generatedByAI}</p>
                <h2 className="text-3xl font-serif font-bold italic mt-1 text-[#3a3a2a] leading-tight">{result.recipe.title}</h2>
                <p className="mt-3 text-sm text-[#5c5c4e] flex gap-4">
                  <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden /> {result.recipe.cooking_time}</span>
                  <span className="flex items-center gap-1.5"><ChefHat className="w-4 h-4" aria-hidden /> {result.recipe.difficulty}</span>
                </p>
              </div>
              <p className="flex gap-2 text-sm text-[#5c5c4e] bg-[#f5f5f0] rounded-2xl p-4"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {t.aiCaution}</p>
              <div>
                <h3 className="font-bold text-[#3a3a2a] mb-2">{t.ingredientsHeading}</h3>
                <ul className="divide-y divide-[#eeeee7]">{result.recipe.ingredients.map((x, i) => <li key={i} className="py-2 text-[15px]">{x}</li>)}</ul>
              </div>
              <div>
                <h3 className="font-bold text-[#3a3a2a] mb-3">{t.stepsHeading}</h3>
                <ol className="space-y-4">
                  {result.recipe.steps.map((x, i) => (
                    <li key={i} className="flex gap-3 text-[15px] leading-relaxed"><span className="font-serif italic font-bold text-[#5a5a40] text-xl leading-none w-6 shrink-0">{i + 1}</span>{x}</li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="p-6 bg-[#fcfcf9] border-t border-[#e5e5df] space-y-3">
              <p className="text-sm text-[#5c5c4e]">{t.saveToCollectionNote}</p>
              <button type="button" onClick={save} className="w-full bg-[#5a5a40] text-white py-3.5 rounded-2xl font-bold cursor-pointer">{t.saveToListBtn}</button>
            </div>
          </section>
        ) : (
          <section className="border-2 border-[#d9d9d0] border-dashed rounded-[32px] flex flex-col items-center justify-center p-10 text-center min-h-52">
            <ChefHat className="w-12 h-12 text-[#a09a88] mb-3" aria-hidden />
            <h3 className="text-[#3a3a2a] font-bold text-lg">{t.pantryReadyTitle}</h3>
            <p className="text-[#5c5c4e] text-sm mt-1 max-w-sm">{t.pantryReadySub}</p>
          </section>
        )}
      </div>
    </div>
  );
}
