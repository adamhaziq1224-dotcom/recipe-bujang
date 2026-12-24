import { useEffect, useRef, useState } from 'react';
import { Bookmark, ChartNoAxesColumnIncreasing, Clock, ExternalLink, Info, Minus, Play, Plus, Star, UtensilsCrossed, Users } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { getPreference, setPreference } from '../data/db';
import { auth, saveUserRating } from '../firebase';
import { minutesOf } from '../logic/filters';
import { lineStatuses } from '../logic/pantry';
import { useRecipe } from '../logic/useRecipe';
import { fill, formatMinutes } from '../utils/translations';
import { RecipeImage } from './RecipeImage';
import { btn, btnPrimary, Empty, Flag, IconButton, Page } from './ui';

const MAX_SERVINGS = 50;

/** Star ratings used to be stored under the recipe title in localStorage. */
function oldRating(title: string): number {
  try {
    return Number(JSON.parse(localStorage.getItem('pantry_user_ratings') || '{}')[title]) || 0;
  } catch {
    return 0;
  }
}

function RatingRow({ id, title }: { id: string; title: string }) {
  const { t, showToast } = useApp();
  const [stars, setStars] = useState(0);

  useEffect(() => {
    let active = true;
    getPreference<Record<string, number>>('ratings', {}).then((all) => active && setStars(all[id] ?? oldRating(title)), () => {});
    return () => { active = false; };
  }, [id, title]);

  const rate = async (value: number) => {
    setStars(value);
    showToast(fill(t.ratingToast, { stars: value }));
    const all = await getPreference<Record<string, number>>('ratings', {});
    await setPreference('ratings', { ...all, [id]: value });
    if (auth.currentUser) saveUserRating(auth.currentUser.uid, title, value).catch((e) => console.warn('Rating not synced:', e));
  };

  return (
    <div role="group" aria-label={t.yourRating}>
      <p className="text-[15px] font-medium">{t.yourRating}</p>
      <div className="flex -ml-3">
        {[1, 2, 3, 4, 5].map((value) => (
          <button key={value} type="button" onClick={() => rate(value)} aria-label={fill(t.rateStar, { count: value })} aria-pressed={stars === value} className="w-12 h-12 flex items-center justify-center">
            <Star className={`w-6 h-6 ${value <= stars ? 'fill-brand text-brand' : 'text-muted'}`} aria-hidden />
          </button>
        ))}
      </div>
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

export function RecipeDetail({ id }: { id: string }) {
  const { t, lang, byId, savedIds, saveRecipe, unsave, pantry, push, pop } = useApp();
  const base = byId.get(id)?.servings ?? 0;
  const [servings, setServings] = useState(base);
  const [tab, setTab] = useState<'ingredients' | 'steps'>('ingredients');
  const [ticked, setTicked] = useState<Set<number>>(new Set());
  const body = useRef<HTMLDivElement>(null);
  const recipe = useRecipe(id, servings);
  if (!recipe) return <Page title={t.backBtn}><Empty Icon={UtensilsCrossed} title={t.noRecipesFound}><button type="button" onClick={pop} className={btnPrimary}>{t.backBtn}</button></Empty></Page>;

  const { app, plain, title, about, ingredients, steps } = recipe;
  const isSaved = savedIds.has(id);
  const statuses = app ? lineStatuses(app, pantry.items) : [];
  const total = statuses.filter((s) => s !== 'water').length;
  const have = statuses.filter((s) => s === 'have').length;
  const country = app && getCountry(app.country);
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${t.videoWord} ${title.replace(/\(.*?\)/g, '')}`)}`;

  const choose = (next: typeof tab) => {
    setTab(next);
    const scroller = body.current?.closest('[data-scroll]');
    if (next === 'steps') scroller?.scrollTo(0, 0);
  };
  const tick = (i: number) => setTicked((old) => { const next = new Set(old); if (!next.delete(i)) next.add(i); return next; });

  const facts = (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
      {app ? (
        <>
          <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden /> {formatMinutes(minutesOf(app), t)}</span>
          <span className="flex items-center gap-1.5"><Users className="w-4 h-4" aria-hidden /> {fill(t.servings, { count: servings })}</span>
          <span className="flex items-center gap-1.5"><ChartNoAxesColumnIncreasing className="w-4 h-4" aria-hidden /> {t.difficulty[app.difficulty]}</span>
        </>
      ) : (
        <>
          {plain!.prepTime && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" aria-hidden /> {plain!.prepTime}</span>}
          {plain!.difficulty && <span className="flex items-center gap-1.5"><ChartNoAxesColumnIncreasing className="w-4 h-4" aria-hidden /> {plain!.difficulty}</span>}
        </>
      )}
    </p>
  );

  return (
    <Page title={title} narrow
      actions={(app || isSaved) && <IconButton Icon={Bookmark} pressed={isSaved} label={fill(isSaved ? t.unsaveRecipe : t.saveRecipe, { title })} className={isSaved ? 'text-brand [&_svg]:fill-brand' : ''} onClick={() => void (isSaved ? unsave(id) : saveRecipe(app!))} />}
      banner={app && tab === 'ingredients' && (
        <div className="max-w-3xl mx-auto">
          <RecipeImage src={recipe.photo} alt={title} className="w-full h-56 md:h-96" />
          {app.image && (
            <p className="px-4 pt-2 text-xs text-muted">
              <a href={app.image.page} target="_blank" rel="noopener noreferrer" className="underline">{fill(t.photoBy, { author: app.image.author, licence: app.image.licence })}</a>
            </p>
          )}
        </div>
      )}
      footer={steps.length > 0 && <button type="button" onClick={() => push({ kind: 'cook', id, servings })} className={`${btnPrimary} w-full`}><Play className="w-5 h-5 fill-current" aria-hidden /> {t.startCooking}</button>}>
      <div ref={body}>
        {tab === 'steps' ? (
          <div className="flex items-center gap-4">
            {app && <RecipeImage src={recipe.photo} alt="" small className="w-24 h-20 rounded-xl shrink-0" />}
            <div className="min-w-0 space-y-1.5"><h1 className="text-xl font-bold leading-snug tracking-tight">{title}</h1>{facts}</div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <h1 className="text-[1.75rem] leading-tight font-bold tracking-tight">{title}</h1>
              {country && <p className="mt-1.5 text-sm text-muted flex items-center gap-2"><Flag country={country} className="w-6 h-[18px]" /> {country.name[lang]}</p>}
            </div>
            {about && <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{about}</p>}
            {facts}
            {plain && <p className="flex gap-2 text-sm bg-surface border border-line rounded-xl p-3.5"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {t.savedOtherLanguage}</p>}
            {app && (
              <>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  {[[t.prepTime, formatMinutes(app.prepMin, t)], [t.cookTime, formatMinutes(app.cookMin, t)]].map(([label, value]) => (
                    <div key={label} className="border border-line rounded-xl px-3.5 py-2.5"><dt className="text-muted">{label}</dt><dd className="font-semibold">{value}</dd></div>
                  ))}
                </dl>
                <div role="group" aria-label={t.portions} className="bg-sage rounded-xl pl-4 pr-2 py-1.5 flex items-center gap-1">
                  <span className="flex-1 font-medium text-[15px]">{t.portions}</span>
                  <button type="button" disabled={servings <= 1} onClick={() => setServings(servings - 1)} aria-label={t.fewer} className="w-12 h-12 flex items-center justify-center disabled:opacity-40"><span className="w-10 h-10 rounded-full bg-white border border-line flex items-center justify-center"><Minus className="w-5 h-5" aria-hidden /></span></button>
                  <output className="w-9 text-center text-lg font-semibold tabular-nums" aria-live="polite">{servings}</output>
                  <button type="button" disabled={servings >= MAX_SERVINGS} onClick={() => setServings(servings + 1)} aria-label={t.moreServings} className="w-12 h-12 flex items-center justify-center disabled:opacity-40"><span className="w-10 h-10 rounded-full bg-white border border-line flex items-center justify-center"><Plus className="w-5 h-5" aria-hidden /></span></button>
                </div>
              </>
            )}
          </div>
        )}

        <div role="tablist" className="flex border-b border-line mt-4 sticky top-0 bg-white z-10">
          {([['ingredients', t.ingredientsHeading], ['steps', t.stepsHeading]] as const).map(([key, label]) => (
            <button key={key} type="button" role="tab" id={`${id}-tab-${key}`} aria-selected={tab === key} aria-controls={`${id}-panel`} onClick={() => choose(key)}
              className={`flex-1 min-h-12 px-2 text-[15px] border-b-[3px] -mb-px ${tab === key ? 'border-brand text-brand font-semibold' : 'border-transparent text-muted font-medium'}`}>{label}</button>
          ))}
        </div>

        <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${tab}`} className="pt-3">
          {servings !== base && app && <p className="flex gap-2 text-sm bg-surface border border-line rounded-xl p-3.5 mb-2"><Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden /> {fill(t.scaledNote, { count: servings, original: base })}</p>}
          {tab === 'ingredients' ? (
            <>
              {ingredients.length === 0 && <p className="text-muted">{t.noIngredients}</p>}
              {pantry.items.length > 0 && total > 0 && <p className="text-sm font-medium text-brand py-1">{fill(t.pantrySummary, { have, total })}</p>}
              <ul className="divide-y divide-line">
                {ingredients.map((line, i) => (
                  <li key={i}>
                    <label className="flex items-center gap-3 min-h-13 py-2.5">
                      <input type="checkbox" checked={ticked.has(i)} onChange={() => tick(i)} className="w-6 h-6 shrink-0 accent-brand" />
                      <span className={`flex-1 text-[15px] leading-snug ${ticked.has(i) ? 'text-muted line-through' : ''}`}>{line}</span>
                      {pantry.items.length > 0 && statuses[i] && statuses[i] !== 'water' && (
                        <span className={`shrink-0 text-xs font-medium px-2.5 py-1 rounded-lg border ${statuses[i] === 'have' ? 'bg-sage border-sage text-brand-dark' : 'bg-white border-line text-muted'}`}>{statuses[i] === 'have' ? t.inPantry : t.missing}</span>
                      )}
                    </label>
                  </li>
                ))}
              </ul>
              {app && (
                <div className="mt-4 text-sm bg-surface border border-line rounded-xl p-4 space-y-1.5">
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
                    <span className="w-8 h-8 shrink-0 rounded-full bg-sage text-brand-dark font-semibold text-sm flex items-center justify-center">{i + 1}</span>
                    <p className="text-base leading-relaxed pt-0.5">{step}</p>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>

        <section className="mt-6 pt-5 border-t border-line space-y-4">
          <a href={video} target="_blank" rel="noopener noreferrer" className={`${btn} w-full bg-youtube text-white hover:bg-youtube-dark`}><YouTubeSymbol /> {t.videoTutorial} <ExternalLink className="w-4 h-4" aria-hidden /></a>
          {app && (
            <>
              <RatingRow id={app.id} title={app.name.ms} />
              <div className="text-sm text-muted space-y-1 leading-relaxed">
                <h2 className="text-base font-semibold text-ink">{t.moreAbout}</h2>
                <p>{t.origin}: {app.origin[lang]}</p>
                <p>{t.sourceHeading}: {app.source.type === 'original' ? t.sourceOriginal : fill(t.sourceWikibooks, { licence: app.source.licence ?? 'CC BY-SA 4.0' })}</p>
                {app.source.reference && <a href={app.source.reference} target="_blank" rel="noopener noreferrer" className="underline inline-flex items-center min-h-12">{t.sourceReference}</a>}
              </div>
            </>
          )}
        </section>
      </div>
    </Page>
  );
}
