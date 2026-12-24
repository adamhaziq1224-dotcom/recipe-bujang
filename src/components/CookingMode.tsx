import { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight, Clock, Home, ListChecks, Minus, Pause, Play, Plus, RotateCcw, Sun, X } from 'lucide-react';
import { useApp } from '../appContext';
import { prepareSound, ring, useScreenOn } from '../logic/alarm';
import { clock, stepSeconds } from '../logic/stepTime';
import { useRecipe } from '../logic/useRecipe';
import { useAndroidBack } from '../native/backButton';
import { fill } from '../utils/translations';
import { Confirm, Dialog } from './Dialog';
import { RecipeImage } from './RecipeImage';
import { btn, btnOutline, btnPrimary, Page } from './ui';

const DEFAULT_SECONDS = 5 * 60;

interface Timer {
  step: number;
  total: number;
  left: number;
  /** When it will end, in clock time, so it stays right if the phone was asleep. Null while paused. */
  endsAt: number | null;
}

export function CookingMode({ id, servings }: { id: string; servings: number }) {
  const { t, pop, replace } = useApp();
  const recipe = useRecipe(id, servings);
  const [step, setStep] = useState(0);
  const [asking, setAsking] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [timer, setTimer] = useState<Timer | null>(null);
  /** Time chosen for a step whose timer has not started. */
  const [chosen, setChosen] = useState<Record<number, number>>({});
  const [doneStep, setDoneStep] = useState<number | null>(null);
  const heading = useRef<HTMLParagraphElement>(null);
  const awake = useScreenOn();
  useAndroidBack(true, () => setAsking(true));

  const running = timer?.endsAt != null;
  useEffect(() => {
    if (!timer?.endsAt) return;
    const { endsAt } = timer;
    const tick = () => {
      const left = Math.max(0, (endsAt - Date.now()) / 1000);
      if (left > 0) return setTimer((old) => old && { ...old, left });
      setTimer(null);
      setDoneStep(timer.step);
      void ring();
    };
    const every = window.setInterval(tick, 250);
    return () => window.clearInterval(every);
  }, [timer?.endsAt]);

  if (!recipe) return null;
  const { title, steps, ingredients } = recipe;
  const last = step === steps.length - 1;
  const found = stepSeconds(steps[step]);
  const mine = timer?.step === step ? timer : null;
  const planned = chosen[step] ?? found ?? DEFAULT_SECONDS;
  const shown = mine ? mine.left : planned;

  const go = (next: number) => {
    setStep(next);
    heading.current?.closest('[data-scroll]')?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  };
  const start = () => {
    prepareSound();
    setDoneStep(null);
    setTimer({ step, total: mine?.total ?? planned, left: shown, endsAt: Date.now() + shown * 1000 });
  };
  const pause = () => setTimer((old) => old && { ...old, endsAt: null });
  const reset = () => { setTimer(null); setDoneStep(null); setChosen(({ [step]: _, ...rest }) => rest); };
  const adjust = (seconds: number) => {
    const next = Math.min(6 * 3600, Math.max(60, shown + seconds));
    if (mine) setTimer({ ...mine, left: next, total: next });
    else setChosen({ ...chosen, [step]: next });
  };

  return (
    <Page title={title} narrow onBack={() => setAsking(true)}
      footer={
        <div className="flex gap-3">
          <button type="button" disabled={step === 0} onClick={() => go(step - 1)} className={`${btnOutline} flex-1`}><ChevronLeft className="w-5 h-5" aria-hidden /> {t.previous}</button>
          {last
            ? <button type="button" onClick={() => replace({ kind: 'done', id })} className={`${btnPrimary} flex-1`}><Check className="w-5 h-5" aria-hidden /> {t.finish}</button>
            : <button type="button" onClick={() => go(step + 1)} className={`${btnPrimary} flex-1`}>{t.next} <ChevronRight className="w-5 h-5" aria-hidden /></button>}
        </div>
      }>
      <p ref={heading} tabIndex={-1} className="text-sm font-medium text-muted outline-none">{fill(t.stepOf, { step: step + 1, total: steps.length })}</p>
      <div className="flex gap-1.5 mt-2.5" aria-hidden>{steps.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-brand' : 'bg-sage'}`} />)}</div>

      {doneStep !== null && (
        <div role="alert" className="mt-4 bg-brand text-white rounded-2xl p-4 flex items-center gap-3">
          <Clock className="w-6 h-6 shrink-0" aria-hidden />
          <p className="flex-1 text-[15px] font-medium">{fill(t.stepNumber, { step: doneStep + 1 })}: {t.timerDone}</p>
          <button type="button" onClick={() => setDoneStep(null)} aria-label={t.close} className="w-12 h-12 flex items-center justify-center shrink-0"><X className="w-5 h-5" aria-hidden /></button>
        </div>
      )}
      {timer && !mine && (
        <button type="button" onClick={() => go(timer.step)} className="mt-4 w-full bg-sage text-brand-dark rounded-xl min-h-12 px-4 flex items-center gap-2 text-sm font-medium">
          <Clock className="w-5 h-5" aria-hidden /> <span className="flex-1 text-left">{fill(t.timerFor, { step: timer.step + 1 })}</span> <span className="tabular-nums text-base font-semibold">{clock(timer.left)}</span>
        </button>
      )}

      <p className="mt-6 text-2xl md:text-3xl font-medium leading-normal md:leading-normal">{steps[step]}</p>
      <button type="button" onClick={() => setListOpen(true)} className="mt-4 min-h-12 flex items-center gap-2 text-brand font-medium text-[15px]"><ListChecks className="w-5 h-5" aria-hidden /> {t.viewIngredients}</button>

      <section aria-label={t.timer} className="mt-5 bg-sage rounded-2xl p-5 text-center text-brand-dark">
        <h2 className="flex items-center justify-center gap-2 text-[15px] font-medium"><Clock className="w-5 h-5" aria-hidden /> {t.timer}</h2>
        <div className="flex items-center justify-center gap-2 my-1">
          <button type="button" disabled={running && !!mine || shown <= 60} onClick={() => adjust(-60)} aria-label={t.timerLess} className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-30"><Minus className="w-6 h-6" aria-hidden /></button>
          <p role="timer" className="min-w-44 text-[3.25rem] leading-tight font-bold tracking-tight tabular-nums">{clock(shown)}</p>
          <button type="button" disabled={running && !!mine} onClick={() => adjust(60)} aria-label={t.timerMore} className="w-12 h-12 rounded-full flex items-center justify-center disabled:opacity-30"><Plus className="w-6 h-6" aria-hidden /></button>
        </div>
        <p className="text-sm mb-4">{found ? t.timerFromStep : t.timerNoTime}</p>
        <div className="flex gap-2">
          {mine && running
            ? <button type="button" onClick={pause} className={`${btnPrimary} flex-1`}><Pause className="w-5 h-5 fill-current" aria-hidden /> {t.pauseTimer}</button>
            : <button type="button" onClick={start} className={`${btnPrimary} flex-1`}><Play className="w-5 h-5 fill-current" aria-hidden /> {mine ? t.resumeTimer : t.startTimer}</button>}
          <button type="button" onClick={reset} disabled={!mine && chosen[step] === undefined} className={`${btn} bg-white`}><RotateCcw className="w-5 h-5" aria-hidden /> {t.resetTimer}</button>
        </div>
      </section>
      {awake && <p className="mt-3 text-[13px] text-muted flex items-center justify-center gap-1.5"><Sun className="w-4 h-4" aria-hidden /> {t.screenAwake}</p>}

      {listOpen && (
        <Dialog title={t.ingredientsHeading} closeLabel={t.close} onClose={() => setListOpen(false)}>
          <ul className="divide-y divide-line">{ingredients.map((line, i) => <li key={i} className="py-3 text-base">{line}</li>)}</ul>
        </Dialog>
      )}
      {asking && <Confirm title={t.exitTitle} text={t.exitText} yes={t.exitConfirm} no={t.keepCooking} closeLabel={t.close} onYes={pop} onNo={() => setAsking(false)} />}
    </Page>
  );
}

export function CookingComplete({ id }: { id: string }) {
  const { t, savedIds, saveRecipe, pop, goHome } = useApp();
  const recipe = useRecipe(id);
  if (!recipe) return null;
  const isSaved = savedIds.has(id);
  return (
    <Page title={recipe.title} narrow onBack={pop}>
      <div className="max-w-md mx-auto text-center pt-2">
        <span className="w-24 h-24 mx-auto rounded-full bg-sage text-brand flex items-center justify-center"><Check className="w-12 h-12" strokeWidth={2.5} aria-hidden /></span>
        <h1 className="mt-4 text-[1.75rem] font-bold tracking-tight text-brand">{t.readyToServe}</h1>
        <p className="mt-1 text-base text-muted">{fill(t.readyText, { title: recipe.title })}</p>
        {recipe.app && <RecipeImage src={recipe.photo} alt={recipe.title} className="w-full h-60 rounded-2xl mt-5" />}
        <p className="mt-4 text-xl font-semibold">{recipe.title}</p>
        <div className="mt-5 space-y-3">
          <button type="button" disabled={isSaved || !recipe.app} onClick={() => void saveRecipe(recipe.app!)} className={`${btnOutline} w-full`}>
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-current' : ''}`} aria-hidden /> {isSaved ? t.savedInCollectionBtn : t.saveToListBtn}
          </button>
          <button type="button" onClick={goHome} className={`${btnPrimary} w-full`}><Home className="w-5 h-5" aria-hidden /> {t.backHome}</button>
        </div>
      </div>
    </Page>
  );
}
