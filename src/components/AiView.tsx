import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, CircleAlert, Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import { useApp } from '../appContext';
import { COUNTRIES } from '../data/countries';
import { AI_CATEGORY, generateRecipe, requestText, TIME_CHOICES } from '../logic/aiRecipe';
import { Course, COURSES } from '../data/types';
import { useStable } from '../logic/gestures';
import { INGREDIENTS } from '../logic/ingredients';
import { Named, pantryName } from '../logic/pantry';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { CountryCard, CountryPicker, countryOf, OtherCard, POPULAR } from './CountryParts';
import { IngredientBar } from './IngredientBar';
import { btnOutline, btnPrimary, btnSoft, card, Chip, Chips, Page, PageTitle, SectionTitle, Stepper } from './ui';

type State = { kind: 'form' } | { kind: 'busy'; since: number } | { kind: 'error'; message: string };

/** What is known while waiting: the request is out, and how long it has taken. There is no made-up percentage. */
function Waiting({ since, country, onCancel }: { since: number; country: string; onCancel: () => void }) {
  const { t } = useApp();
  const [seconds, setSeconds] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
    const every = window.setInterval(() => setSeconds(Math.floor((Date.now() - since) / 1000)), 1000);
    return () => window.clearInterval(every);
  }, [since]);
  const stage = seconds < 3 ? t.aiStageSend : seconds < 20 ? t.aiStageWrite : t.aiStageSlow;
  return (
    <div ref={box} tabIndex={-1} className="py-10 px-3 text-center outline-none animate-rise">
      <div aria-hidden className="relative w-36 h-36 mx-auto">
        <span className="absolute inset-0 rounded-full border-4 border-sage border-t-brand animate-spin" />
        <span className="absolute inset-3 rounded-full bg-sage" />
        <Sparkles className="absolute inset-0 m-auto w-14 h-14 text-brand animate-breathe" strokeWidth={1.5} />
      </div>
      <h2 className="mt-7 text-2xl font-extrabold tracking-[-0.03em]">{fill(t.aiCreating, { country })}</h2>
      <p role="status" key={stage} className="mt-2 text-base text-muted leading-relaxed animate-rise">{stage}</p>
      <div role="progressbar" aria-label={t.aiStageWrite} className="mt-6 mx-auto max-w-xs h-1.5 rounded-full bg-sage overflow-hidden"><span className="block h-full w-1/3 rounded-full bg-brand animate-slide" /></div>
      <p aria-hidden className="mt-2.5 text-sm text-muted tabular-nums">{fill(t.secondsPassed, { count: seconds })}</p>
      <button type="button" onClick={onCancel} className={`${btnOutline} mt-7 min-w-44`}><X className="w-5 h-5" aria-hidden /> {t.cancel}</button>
    </div>
  );
}

/** `main` is the page in the navigation dock. Without it, the page is opened from a country and has a back button. */
export function AiView({ country: first, main }: { country?: string; main?: boolean }) {
  const { t, lang, pantry, aiItems, setAiItems, drafts, addDraft, push, openRecipe, showToast } = useApp();
  const [countryId, setCountryId] = useState(first ?? 'MY');
  const [servings, setServings] = useState(2);
  const [minutes, setMinutes] = useState<(typeof TIME_CHOICES)[number]>(30);
  const [course, setCourse] = useState<Course | 'any'>('any');
  const [state, setState] = useState<State>({ kind: 'form' });
  const [choosing, setChoosing] = useState(false);
  const cancel = useRef<AbortController | null>(null);
  const country = countryOf(countryId);
  useEffect(() => () => cancel.current?.abort(), []);

  const names = aiItems.map((i) => pantryName(i, lang));
  const has = (id: string) => aiItems.some((i) => i.id === id);
  const add = (list: Named[]) => {
    const fresh = list.filter((i) => !has(i.id));
    if (!fresh.length) return showToast(t.alreadyListed);
    haptic('tick');
    setAiItems((now) => [...now, ...fresh.map(({ id, name, names }) => ({ id, name, names }))]);
  };
  const home = pantry.items.filter((i) => !has(i.id));
  // The usual ingredients of the chosen country, as listed ingredients, so their names follow the language.
  const quick = useMemo(() => country.pantry.en.map((en, n): Named => {
    const known = INGREDIENTS.find((i) => i.words.includes(en.toLowerCase()));
    return known ? { id: known.id } : { id: `own:${en.toLowerCase().replace(/[^a-z0-9]/g, '')}`, names: { ms: country.pantry.ms[n], en } };
  }).filter((i, n, all) => all.findIndex((x) => x.id === i.id) === n), [country]);
  const { text, left } = requestText(names, servings, minutes, lang, course === 'any' ? undefined : course);
  const last = [...drafts.values()].pop();

  const generate = useStable(async () => {
    if (!aiItems.length || state.kind === 'busy') return;
    haptic('select');
    const mine = (cancel.current = new AbortController());
    setState({ kind: 'busy', since: Date.now() });
    try {
      const recipe = await generateRecipe(text, country.name[lang], lang, mine.signal);
      const id = `ai-${Date.now()}`;
      addDraft({
        id, servings, lang,
        title: recipe.title,
        description: fill(t.aiSavedAbout, { country: country.name[lang], count: servings }),
        cuisineType: AI_CATEGORY,
        country: country.name[lang],
        category: AI_CATEGORY,
        prepTime: recipe.cooking_time,
        difficulty: recipe.difficulty,
        ingredients: recipe.ingredients,
        instructions: recipe.steps,
        image: recipe.similarDish ? `/photos/${recipe.similarDish}.webp` : undefined,
      });
      haptic('success');
      setState({ kind: 'form' });
      push({ kind: 'recipe', id });
    } catch (error: any) {
      if (mine.signal.aborted) return;
      haptic('reject');
      setState({ kind: 'error', message: error.message });
    }
  });
  const stop = () => {
    cancel.current?.abort();
    haptic('tick');
    setState({ kind: 'form' });
    showToast(t.aiCancelled);
  };

  const page = { heading: t.whatCanICook, title: main ? undefined : t.tabAi };
  if (state.kind === 'busy') return <Page {...page} narrow><Waiting since={state.since} country={country.name[lang]} onCancel={stop} /></Page>;
  if (state.kind === 'error') {
    return (
      <Page {...page} narrow>
        <div role="alert" className="py-14 px-3 text-center animate-rise">
          <span className="w-24 h-24 mx-auto rounded-full bg-warn-soft text-warn flex items-center justify-center"><CircleAlert className="w-11 h-11" strokeWidth={1.5} aria-hidden /></span>
          <h2 className="mt-5 text-2xl font-extrabold tracking-[-0.03em]">{t.aiErrorTitle}</h2>
          <p className="mt-2 text-base leading-relaxed">{state.message}</p>
          <p className="mt-1 text-sm text-muted">{t.aiErrorKept}</p>
          <div className="mt-7 max-w-xs mx-auto space-y-2.5">
            <button type="button" onClick={() => void generate()} className={`${btnPrimary} w-full`}><RefreshCw className="w-5 h-5" aria-hidden /> {t.retry}</button>
            <button type="button" onClick={() => setState({ kind: 'form' })} className={`${btnSoft} w-full`}>{t.changeIngredients}</button>
          </div>
        </div>
      </Page>
    );
  }

  const row = POPULAR.includes(countryId) ? POPULAR : [countryId, ...POPULAR];
  return (
    <Page {...page} narrow>
      <PageTitle title={t.whatCanICook} sub={t.aiIntro} />
      <div className="mt-3 bg-brand text-white rounded-3xl p-3.5 pl-5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-4xl font-extrabold tracking-tight tabular-nums">{pantry.items.length}</span>
        <span className="flex-1 min-w-24 text-sm leading-tight">{t.inYourPantry}</span>
        {home.length > 0 && <button type="button" onClick={() => add(home)} className={`${btnSoft} px-4! text-sm! shrink-0`}>{t.usePantry}</button>}
        {!pantry.items.length && <button type="button" onClick={() => push({ kind: 'add', to: 'pantry' })} className={`${btnSoft} px-4! text-sm! shrink-0`}>{t.addIngredients}</button>}
      </div>

      {last && (
        <button type="button" onClick={() => openRecipe(last.id)} className={`${card} mt-3 w-full p-3 flex items-center gap-3 text-left`}>
          <span className="w-10 h-10 shrink-0 rounded-2xl bg-sage text-brand flex items-center justify-center"><Sparkles className="w-5 h-5" aria-hidden /></span>
          <span className="flex-1 min-w-0"><span className="block text-[13px] text-muted">{t.lastAiRecipe}</span><span className="block font-bold truncate">{last.title}</span></span>
          <ChevronRight className="w-5 h-5 text-muted shrink-0" aria-hidden />
        </button>
      )}

      <section className="mt-5">
        <div className="flex items-center justify-between min-h-11 mb-1">
          <h2 className="text-[1.3rem] font-bold tracking-[-0.02em]">{fill(t.yourIngredients, { count: aiItems.length })}</h2>
          {aiItems.length > 0 && <button type="button" onClick={() => { const before = aiItems; setAiItems(() => []); showToast(t.listCleared, 'success', { label: t.undo, run: () => setAiItems(() => before) }); }} className="text-sm text-brand font-semibold min-h-11 px-1">{t.clearAll}</button>}
        </div>
        <IngredientBar to="ai" items={aiItems} onAdd={add} onList={() => push({ kind: 'add', to: 'ai' })} />
        {aiItems.length === 0 ? <p className="mt-3 text-sm text-muted">{t.noIngredientsYet}</p> : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {aiItems.map((i) => (
              <li key={i.id} className="animate-chip max-w-full">
                <button type="button" onClick={() => { haptic('tick'); setAiItems((now) => now.filter((x) => x.id !== i.id)); }} aria-label={fill(t.removeIngredient, { name: pantryName(i, lang) })} className="min-h-11 max-w-full bg-sage text-brand-dark pl-4 pr-3 rounded-2xl text-sm font-semibold inline-flex items-center gap-2"><span className="truncate">{pantryName(i, lang)}</span> <X className="h-4 w-4 shrink-0" aria-hidden /></button>
              </li>
            ))}
          </ul>
        )}
        {left > 0 && <p role="status" className="mt-2 text-sm text-warn">{fill(t.aiTooMany, { count: aiItems.length - left })}</p>}
      </section>

      <section className="mt-5">
        <SectionTitle title={t.cuisineLabelAi} />
        <div role="group" aria-label={t.cuisineLabelAi} className="rail gap-4 py-2 pl-5!">
          {row.map((id) => <CountryCard key={id} small country={countryOf(id)} on={countryId === id} onClick={() => { haptic('select'); setCountryId(id); }} />)}
          <OtherCard count={COUNTRIES.length - POPULAR.length} onClick={() => setChoosing(true)} />
        </div>
        <p className="mt-2 mb-2 text-sm text-muted">{fill(t.recommendedIngredients, { country: country.name[lang] })} {t.tapToAdd}</p>
        <div className="flex flex-wrap gap-2">
          {quick.filter((i) => !has(i.id)).slice(0, 8).map((i) => <button key={i.id} type="button" onClick={() => add([i])} className="animate-chip min-h-11 text-sm font-semibold px-3.5 rounded-2xl border border-line bg-white inline-flex items-center gap-1.5"><Plus className="w-4 h-4 text-brand" aria-hidden /> {pantryName(i, lang)}</button>)}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="text-base font-bold mb-1">{t.courseLabel}</h2>
        <Chips<Course | 'any'> label={t.courseLabel} value={course} onChange={setCourse} options={[{ id: 'any', label: t.anyOption }, ...COURSES.map((c) => ({ id: c, label: t.course[c] }))]} />
      </section>

      <div className="mt-5"><Stepper label={t.portions} value={servings} min={1} max={12} onChange={setServings} /></div>
      <section className="mt-4">
        <h2 className="text-base font-bold mb-2">{t.totalTime}</h2>
        <div role="group" aria-label={t.totalTime} className="flex flex-wrap gap-2">{TIME_CHOICES.map((m) => <Chip key={m} on={minutes === m} onClick={() => setMinutes(m)}>{m ? fill(t.upToMinutes, { count: m }) : t.anyOption}</Chip>)}</div>
      </section>

      <button type="button" onClick={() => void generate()} disabled={!aiItems.length} className={`${btnPrimary} w-full mt-6 min-h-15! text-base!`}><Sparkles className="h-5 w-5" aria-hidden /> {t.generateRecipe}</button>
      <p className="mt-2.5 text-center text-[13px] text-muted">{aiItems.length ? t.aiPrivacyNote : t.selectFirst}</p>
      {choosing && <CountryPicker value={countryId} onPick={setCountryId} onClose={() => setChoosing(false)} />}
    </Page>
  );
}
