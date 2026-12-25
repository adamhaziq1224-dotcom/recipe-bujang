import { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChartNoAxesColumnIncreasing, Clock, Info, LucideIcon, Play, Share2, ShieldCheck, Sparkles, Star, UtensilsCrossed, Users } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { getPreference, setPreference } from '../data/db';
import { auth, saveUserRating } from '../firebase';
import { minutesOf } from '../logic/filters';
import { AI_CATEGORY, similarDish } from '../logic/aiRecipe';
import { completeMeal, courseOf } from '../logic/courses';
import { photoArrives } from '../logic/motion';
import { lineStatuses } from '../logic/pantry';
import { useRecipe } from '../logic/useRecipe';
import { haptic } from '../native/haptics';
import { fill, formatMinutes } from '../utils/translations';
import { BookmarkFace } from './RecipeCard';
import { RecipeImage } from './RecipeImage';
import { btnOutline, btnPrimary, btnSoft, Empty, Flag, Page, SectionTitle, Stepper } from './ui';

const MAX_SERVINGS = 50;

/** Star ratings used to be stored under the recipe title in localStorage. */
function oldRating(title: string): number {
  try {
    return Number(JSON.parse(localStorage.getItem('pantry_user_ratings') || '{}')[title]) || 0;
  } catch {
    return 0;
  }
}

/** The user's own rating. There are no ratings from other people, so the number of reviews is 0 or 1. */
function RatingRow({ id, title }: { id: string; title: string }) {
  const { t, showToast } = useApp();
  const [stars, setStars] = useState(0);

  useEffect(() => {
    let active = true;
    getPreference<Record<string, number>>('ratings', {}).then((all) => active && setStars(all[id] ?? oldRating(title)), () => {});
    return () => { active = false; };
  }, [id, title]);

  const store = async (value: number) => {
    setStars(value);
    const all = await getPreference<Record<string, number>>('ratings', {});
    await setPreference('ratings', { ...all, [id]: value });
    if (value && auth.currentUser) saveUserRating(auth.currentUser.uid, title, value).catch((e) => console.warn('Rating not synced:', e));
  };
  const rate = (tapped: number) => {
    const before = stars;
    const value = tapped === stars ? 0 : tapped;
    haptic(value ? 'success' : 'tick');
    const failed = (e: unknown) => { console.error('Rating not saved:', e); setStars(before); showToast(t.actionFailed, 'error'); };
    store(value).then(() => showToast(value ? fill(t.ratingToast, { stars: value }) : t.ratingRemoved, 'success', { label: t.undo, run: () => void store(before).catch(failed) }), failed);
  };

  return (
    <div role="group" aria-label={t.yourRating} className="flex items-center flex-wrap gap-x-3">
      <div className="flex -ml-2.5">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => rate(value)} aria-label={fill(t.rateStar, { count: value })} aria-pressed={stars === value} className="w-11 h-12 flex items-center justify-center">
            <Star key={String(value <= stars)} className={`w-7 h-7 ${value <= stars ? 'fill-star text-star animate-pop' : 'text-muted/60'}`} strokeWidth={1.75} aria-hidden />
          </button>
        ))}
      </div>
      <p className="text-sm text-muted leading-tight">{stars ? <>{t.yourRating}: <b className="text-ink font-semibold">{stars}/5</b></> : t.tapToRate}<span className="block text-[13px]">{fill(t.reviews, { count: stars ? 1 : 0 })}</span></p>
    </div>
  );
}

/** White play button. The hole shows the red of the button behind it. */
function YouTubeSymbol() {
  return (
    <svg viewBox="0 0 28 20" className="w-7 h-5 shrink-0" fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M27.4 3.1A3.5 3.500 0 0 0 24.900.6C22.700 0 14 0 14 0S5.300 0 3.100.6A3.500 3.500 0 0 0 .6 3.100C0 5.300 0 10 0 10s0 4.700.6 6.900a3.500 3.500 0 0 0 2.500 2.500C5.300 20 14 20 14 20s8.700 0 10.900-.6a3.500 3.500 0 0 0 2.500-2.500C28 14.700 28 10 28 10s0-4.700-.6-6.900ZM11.200 14.300V5.700L18.500 10l-7.300 4.300Z" />
    </svg>
  );
}

function Fact({ Icon, label, children }: { Icon: LucideIcon; label: string; children: ReactNode }) {
  return <span className="flex items-center gap-1.5"><Icon className="w-4 h-4 shrink-0" aria-hidden /><span className="sr-only">{label}: </span>{children}</span>;
}

/** One page for recipes in the app, saved AI recipes and an AI recipe that was just made. */
export function RecipeDetail({ id }: { id: string }) {
  const { t, lang, recipes, byId, byCountry, openRecipe, savedIds, drafts, saveRecipe, saveText, unsave, shareRecipe, pantry, push, pop } = useApp();
  const base = byId.get(id)?.servings ?? 0;
  const [servings, setServings] = useState(base);
  const [tab, setTab] = useState<'ingredients' | 'steps'>('ingredients');
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const hero = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const recipe = useRecipe(id, servings);
  useLayoutEffect(() => { photoArrives(hero.current); }, []);
  const plain = recipe?.plain;
  const isAi = plain?.category === AI_CATEGORY;
  const like = useMemo(() => (isAi ? similarDish(plain!.title, recipes, plain!.image) : undefined), [isAi, plain, recipes]);
  const meal = useMemo(() => { const r = byId.get(id); return r ? completeMeal(r, byId, byCountry.get(r.country) ?? []) : []; }, [id, byId, byCountry]);
  if (!recipe) return <Page title={t.backBtn}><Empty Icon={UtensilsCrossed} title={t.noRecipesFound}><button type="button" onClick={pop} className={btnPrimary}>{t.backBtn}</button></Empty></Page>;

  const { app, title, about, ingredients, steps } = recipe;
  const draft = drafts.get(id);
  const isSaved = savedIds.has(id);
  const canSave = !!app || !!draft || isSaved;
  const statuses = app ? lineStatuses(app, pantry.items) : [];
  const total = statuses.filter((s) => s !== 'water').length;
  const have = statuses.filter((s) => s === 'have').length;
  const country = app && getCountry(app.country);
  const image = app ? app.image : like?.image;
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${t.videoWord} ${title.replace(/\(.*?\)/g, '').trim()}`)}`;

  const choose = (next: typeof tab) => {
    haptic('tick');
    setTab(next);
    // Keep the tabs where they are. If they are stuck to the top, the new list starts from its beginning.
    const scroller = tabs.current?.closest('[data-scroll]');
    if (scroller && tabs.current) {
      const start = tabs.current.parentElement!.offsetTop + tabs.current.parentElement!.parentElement!.offsetTop - 64;
      if (scroller.scrollTop > start) scroller.scrollTo(0, start);
    }
  };
  const tick = (i: number) => { haptic('tick'); setTicked((old) => { const next = new Set(old); if (!next.delete(i)) next.add(i); return next; }); };
  const bookmark = () => {
    haptic(isSaved ? 'tick' : 'success');
    if (isSaved) return void unsave(id);
    if (app) return void saveRecipe(app);
    if (draft) { const { id: _, servings: __, lang: ___, ...input } = draft; void saveText(input, id); }
  };
  const cook = (className = '') => <button type="button" onClick={() => push({ kind: 'cook', id, servings: servings || 1 })} className={`${btnPrimary} ${className}`}><Play className="w-5 h-5 fill-current" aria-hidden /> {t.startCooking}</button>;
  const save = !app && canSave && <button type="button" onClick={bookmark} className={`${isSaved ? btnSoft : btnOutline} flex-1`}><BookmarkFace on={isSaved} /> {isSaved ? t.savedInCollectionBtn : t.saveToListBtn}</button>;
  const cookBelow = tab === 'ingredients' && steps.length > 0;

  return (
    <Page title={title} narrow immersive
      actions={(clear) => <>
        <button type="button" onClick={() => shareRecipe(id)} aria-label={fill(t.shareTitle, { title })} className="w-12 h-12 flex items-center justify-center text-brand">
          <span className={`w-10 h-10 rounded-full flex items-center justify-center ${clear ? 'glass shadow-soft' : ''}`}><Share2 className="w-[21px] h-[21px]" aria-hidden /></span>
        </button>
        {canSave && <button type="button" aria-pressed={isSaved} onClick={bookmark} aria-label={fill(isSaved ? t.unsaveRecipe : t.saveRecipe, { title })} className="w-12 h-12 flex items-center justify-center text-brand">
          <span className={`w-10 h-10 rounded-full flex items-center justify-center ${clear ? 'glass shadow-soft' : ''}`}><BookmarkFace on={isSaved} className="w-[22px] h-[22px]" /></span>
        </button>}
      </>}
      banner={
        <div className="max-w-3xl mx-auto">
          <div ref={hero} data-hero className="overflow-hidden">
            {isAi && !image ? (
              <div className="h-60 bg-linear-to-br from-sage to-surface text-brand flex flex-col items-center justify-center gap-2"><Sparkles className="w-12 h-12" strokeWidth={1.5} aria-hidden /><p className="text-sm font-medium text-brand-dark">{t.aiNoPhoto}</p></div>
            ) : <RecipeImage src={image?.src} alt={isAi ? fill(t.servingSuggestion, { dish: like!.name[lang] }) : image ? title : ''} category={app?.category} eager large retry className="w-full h-80 md:h-[26rem]" />}
          </div>
        </div>
      }
      footer={(cookBelow || save) && <div className="flex gap-2.5">{save}{cookBelow && cook('flex-1')}</div>}>
      <div className="relative -mt-14 -mx-4 px-4 pt-5 bg-paper rounded-t-[2rem]">
        {isAi && <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-xl bg-sage text-brand-dark text-[13px] font-bold px-2.5 py-1"><Sparkles className="w-4 h-4" aria-hidden /> {t.generatedByAI}</p>}
        <h1 className="text-[1.9rem] leading-[1.12] font-extrabold tracking-[-0.035em]">{title}</h1>
        {country && <p className="mt-1.5 text-sm text-muted flex items-center gap-2"><Flag country={country} className="w-6 h-[18px]" /> {country.name[lang]}</p>}
        {about && <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-wrap">{about}</p>}

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-x-3.5 gap-y-1 text-sm text-muted">
            {app ? (
              <>
                <Fact Icon={Clock} label={t.time}>{formatMinutes(minutesOf(app), t)}</Fact>
                <Fact Icon={Users} label={t.portions}>{servings}</Fact>
                <Fact Icon={ChartNoAxesColumnIncreasing} label={t.difficultyLabel}>{t.difficulty[app.difficulty]}</Fact>
              </>
            ) : (
              <>
                {plain!.prepTime && <Fact Icon={Clock} label={t.time}>{plain!.prepTime}</Fact>}
                {draft && <Fact Icon={Users} label={t.portions}>{draft.servings}</Fact>}
                {plain!.difficulty && <Fact Icon={ChartNoAxesColumnIncreasing} label={t.difficultyLabel}>{plain!.difficulty}</Fact>}
              </>
            )}
          </div>
          <a href={video} target="_blank" rel="noopener noreferrer" aria-label={`${t.videoTutorial}: ${title}`} className="press shrink-0 min-h-12 px-3.5 rounded-2xl bg-youtube text-white text-sm font-bold inline-flex items-center gap-2"><YouTubeSymbol /> YouTube</a>
        </div>
        {app && <div className="mt-1"><RatingRow id={app.id} title={app.name.ms} /></div>}

        {isAi && <p className="mt-3 flex gap-2.5 text-sm leading-relaxed bg-warn-soft text-warn rounded-2xl p-3.5"><ShieldCheck className="w-5 h-5 shrink-0" aria-hidden /> {t.aiCaution}</p>}
        {app?.image?.like && <p className="mt-2 text-[13px] text-muted">{fill(t.similarPhoto, { dish: app.image.like[lang] })}</p>}
        {isAi && like?.image && <p className="mt-2 text-[13px] text-muted">{fill(t.servingSuggestion, { dish: like.name[lang] })}</p>}
        {(draft ? draft.lang !== lang : plain) && <p className="mt-3 flex gap-2 text-sm bg-surface rounded-2xl p-3.5"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {isAi ? t.aiOneLanguage : t.savedOtherLanguage}</p>}

        {app && (
          <div className="mt-3 space-y-2.5">
            <dl className="grid grid-cols-2 gap-2.5 text-sm">
              {[[t.prepTime, formatMinutes(app.prepMin, t)], [t.cookTime, formatMinutes(app.cookMin, t)]].map(([label, value]) => (
                <div key={label} className="bg-white shadow-soft rounded-2xl px-4 py-2.5"><dt className="text-muted">{label}</dt><dd className="font-bold">{value}</dd></div>
              ))}
            </dl>
            <Stepper label={t.portions} value={servings} min={1} max={MAX_SERVINGS} onChange={setServings} />
          </div>
        )}

        <div>
          <div ref={tabs} role="tablist" className="sticky top-16 z-10 mt-4 bg-surface rounded-2xl p-1 grid grid-cols-2">
            <span aria-hidden className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-soft transition-transform duration-400 ease-(--spring) ${tab === 'steps' ? 'translate-x-full' : ''}`} />
            {([['ingredients', t.ingredientsHeading], ['steps', t.stepsHeading]] as const).map(([key, label]) => (
              <button key={key} type="button" role="tab" id={`${id}-tab-${key}`} aria-selected={tab === key} aria-controls={`${id}-panel`} onClick={() => choose(key)}
                className={`relative min-h-12 px-2 text-[15px] font-semibold ${tab === key ? 'text-brand' : 'text-muted'}`}>{label}</button>
            ))}
          </div>

          <div role="tabpanel" id={`${id}-panel`} key={tab} aria-labelledby={`${id}-tab-${tab}`} className="pt-3 animate-rise">
            {tab === 'steps' && steps.length > 0 && cook('w-full mb-1')}
            {servings !== base && app && <p className="flex gap-2 text-sm bg-surface rounded-2xl p-3.5 my-2"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {fill(t.scaledNote, { count: servings, original: base })}</p>}
            {tab === 'ingredients' ? (
              <>
                {ingredients.length === 0 && <p className="text-muted">{t.noIngredients}</p>}
                {pantry.items.length > 0 && total > 0 && <p className="text-sm font-semibold text-brand py-1">{fill(t.pantrySummary, { have, total })}</p>}
                <ul className="divide-y divide-line">
                  {ingredients.map((line, i) => (
                    <li key={i}>
                      <label className="flex items-center gap-3 min-h-13 py-2.5">
                        <input type="checkbox" checked={ticked.has(i)} onChange={() => tick(i)} className="w-6 h-6 shrink-0 accent-brand" />
                        <span className={`flex-1 text-base leading-snug transition-colors ${ticked.has(i) ? 'text-muted line-through' : ''}`}>{line}</span>
                        {pantry.items.length > 0 && statuses[i] && statuses[i] !== 'water' && (
                          <span className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-lg ${statuses[i] === 'have' ? 'bg-sage text-brand-dark' : 'bg-white text-muted'}`}>{statuses[i] === 'have' ? t.inPantry : t.missing}</span>
                        )}
                      </label>
                    </li>
                  ))}
                </ul>
                {app && (
                  <div className="mt-4 text-sm bg-white shadow-soft rounded-3xl p-4 space-y-1.5">
                    <p>{app.contains.length ? <><strong className="font-semibold">{t.containsLabel}:</strong> {app.contains.map((c) => t.allergen[c]).join(', ')}</> : t.containsNone}</p>
                    <p className="text-muted text-[13px] leading-relaxed">{t.allergenNote}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                {steps.length === 0 && <p className="text-muted">{t.noSteps}</p>}
                <ol className="divide-y divide-line">
                  {steps.map((step, i) => (
                    <li key={i} className="flex gap-3.5 py-4">
                      <span className="w-8 h-8 shrink-0 rounded-full bg-sage text-brand-dark font-bold text-sm flex items-center justify-center">{i + 1}</span>
                      <p className="text-base leading-relaxed pt-0.5">{step}</p>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </div>
        </div>

        {meal.length > 0 && (
          <section className="mt-6">
            <SectionTitle title={t.completeMeal} sub={t.completeMealSub} />
            <div className="rail gap-3 pb-1 mt-2">
              {meal.map((r) => (
                <button key={r.id} type="button" onClick={(e) => openRecipe(r.id, e.currentTarget.querySelector('[data-photo]'))} className="w-32 text-left">
                  <span data-photo={r.id} className="block w-32 h-28 rounded-3xl overflow-hidden shadow-soft"><RecipeImage src={r.image?.src} alt="" small category={r.category} className="w-full h-full" /></span>
                  <span className="block mt-2 px-1 text-[13px] text-brand font-semibold">{t.course[courseOf(r)]}</span>
                  <span className="block px-1 text-sm font-semibold leading-tight line-clamp-2">{r.name[lang].replace(/\s*\(.*?\)/g, '')}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {(app || image) && (
          <section className="mt-5 pt-4 border-t border-line text-sm text-muted space-y-1 leading-relaxed">
            {app && (
              <>
                <h2 className="text-base font-bold text-ink">{t.moreAbout}</h2>
                <p>{t.origin}: {app.origin[lang]}</p>
                <p>{t.sourceHeading}: {app.source.type === 'original' ? t.sourceOriginal : fill(t.sourceWikibooks, { licence: app.source.licence ?? 'CC BY-SA 4.0' })}</p>
                {app.source.reference && <a href={app.source.reference} target="_blank" rel="noopener noreferrer" className="underline flex items-center min-h-12">{t.sourceReference}</a>}
              </>
            )}
            {image && <a href={image.page} target="_blank" rel="noopener noreferrer" className="underline text-[13px] flex items-center min-h-12">{fill(t.photoBy, { author: image.author, licence: image.licence })}</a>}
          </section>
        )}
      </div>
    </Page>
  );
}
