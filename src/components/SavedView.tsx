import { useMemo, useState } from 'react';
import { Bookmark, CloudOff, Compass, RefreshCw, Search, Sparkles } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { AI_CATEGORY, similarDish } from '../logic/aiRecipe';
import { Group, groupOf, GROUPS, plain } from '../logic/filters';
import { haptic } from '../native/haptics';
import { fill } from '../utils/translations';
import { countryOf } from './CountryParts';
import { BookmarkFace, RecipeCard } from './RecipeCard';
import { RecipeImage, SkeletonCard } from './RecipeImage';
import { btnOutline, btnPrimary, btnSoft, card, Chips, Empty, Flag, Page, PageTitle, SearchField, SectionTitle } from './ui';

const IDEAS = 6;

export function SavedView() {
  const { t, lang, recipes, saved, savedState, savedOffline, savedIds, byId, byCountry, matchOf, pantry, reloadSaved, unsave, goTab, openRecipe } = useApp();
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [group, setGroup] = useState<Group | 'all'>('all');
  const rows = useMemo(() => saved.map((s) => ({ s, app: byId.get(s.id) })), [saved, byId]);
  const countries = [...new Set(rows.map((r) => r.app?.country ?? 'other'))];
  const groups = GROUPS.filter((g) => rows.some((r) => r.app && groupOf(r.app.category) === g));
  // The last recipe of a country may have just been removed.
  const place = countries.includes(country) ? country : 'all';
  const kind = group === 'all' || groups.includes(group) ? group : 'all';
  const q = plain(search.trim());
  const shown = rows.filter(({ s, app }) =>
    (place === 'all' || (app?.country ?? 'other') === place) &&
    (kind === 'all' || (app && groupOf(app.category) === kind)) &&
    (!q || plain(app ? `${app.name.ms} ${app.name.en}` : s.title).includes(q)));

  /** What can be cooked from the pantry first, then the best-known Malaysian dishes. */
  const ideas = useMemo(() => {
    const ready = pantry.items.length ? recipes.filter((r) => r.image && matchOf(r).have > 0 && !matchOf(r).missing.length) : [];
    const known = (byCountry.get('MY') ?? []).filter((r) => r.image);
    return [...new Set([...ready.slice(0, 3), ...known])].filter((r) => !savedIds.has(r.id));
  }, [recipes, byCountry, matchOf, pantry.items, savedIds]);
  /** The refresh icon shows the next ones. After the last it starts again. */
  const [from, setFrom] = useState(0);
  const shownIdeas = Array.from({ length: Math.min(IDEAS, ideas.length) }, (_, i) => ideas[(from + i) % ideas.length]);
  const suggestions = savedState === 'ready' && ideas.length > 0 && (
    <section className="mt-6">
      <SectionTitle title={saved.length ? t.youMayLike : t.startWithThese} sub={t.ideasSub} onReload={ideas.length > IDEAS ? () => setFrom((from + IDEAS) % ideas.length) : undefined} />
      <div key={from} className="animate-rise mt-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">{shownIdeas.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
    </section>
  );
  /** The photo of a similar dish, for saved AI recipes. */
  const photoOf = (s: { title: string; category?: string; image?: string }) => (s.category === AI_CATEGORY ? similarDish(s.title, recipes, s.image)?.image?.src : undefined);
  const fan = (byCountry.get('MY') ?? []).filter((r) => r.image).slice(0, 3);
  // Removing is instant, because the message offers to undo it.
  const mark = (id: string, title: string) => (
    <button type="button" aria-pressed onClick={() => { haptic('tick'); void unsave(id); }} aria-label={fill(t.unsaveRecipe, { title })} className="absolute top-1 right-1 w-12 h-12 flex items-center justify-center text-brand">
      <span className="w-9 h-9 rounded-full glass shadow-soft flex items-center justify-center"><BookmarkFace on className="w-[18px] h-[18px]" /></span>
    </button>
  );

  return (
    <Page heading={t.savedRecipesTitle} onRefresh={reloadSaved}>
      <PageTitle title={t.savedRecipesTitle} sub={saved.length ? fill(t.showingRecipes, { count: saved.length }) : undefined} />
      {savedOffline && (
        <div role="status" className="mt-4 bg-sage text-brand-dark rounded-2xl pl-4 pr-1 py-1 flex items-center gap-3 text-sm">
          <CloudOff className="w-5 h-5 shrink-0" aria-hidden /> <span className="flex-1">{t.savedOfflineCopy}</span>
          <button type="button" onClick={() => void reloadSaved()} aria-label={t.refresh} className="w-12 h-12 flex items-center justify-center shrink-0"><RefreshCw className="w-5 h-5" aria-hidden /></button>
        </div>
      )}
      {savedState === 'loading' ? (
        <div role="status" aria-label={t.loadingMore} className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">{[1, 2, 3, 4].map((n) => <SkeletonCard key={n} />)}</div>
      ) : savedState === 'error' ? (
        <div role="alert"><Empty Icon={CloudOff} title={t.savedLoadFailed}><button type="button" onClick={() => void reloadSaved()} className={btnPrimary}>{t.retry}</button></Empty></div>
      ) : !saved.length ? (
        <div className={`${card} mt-3 p-5 text-center animate-rise`}>
          <div aria-hidden className="relative h-32">
            {fan.map((r, i) => <RecipeImage key={r.id} src={r.image?.src} alt="" small className={`absolute! left-1/2 top-2 w-24 h-24 -ml-12 rounded-3xl ring-4 ring-white shadow-float ${['-translate-x-16 -rotate-10 scale-90', 'z-1', 'translate-x-16 rotate-10 scale-90'][i]}`} />)}
            <span className="absolute z-2 left-1/2 -ml-5 bottom-0 w-10 h-10 rounded-full bg-brand text-white ring-4 ring-white flex items-center justify-center"><Bookmark className="w-5 h-5" /></span>
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight">{t.noSavedRecipesTitle}</h2>
          <p className="mt-1 text-[15px] text-muted leading-relaxed">{t.noSavedRecipesSub}</p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <button type="button" onClick={() => goTab('explore')} className={`${btnPrimary} flex-1 px-3! whitespace-nowrap`}><Compass className="w-5 h-5" aria-hidden /> {t.exploreRecipes}</button>
            <button type="button" onClick={() => goTab('ai')} className={`${btnOutline} flex-1 px-3! whitespace-nowrap`}><Sparkles className="w-5 h-5" aria-hidden /> {t.createWithAi}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 space-y-2">
            <SearchField value={search} onChange={setSearch} placeholder={t.savedSearch} />
            {countries.length > 1 && <Chips label={t.countryLabel} value={place} onChange={setCountry} options={[{ id: 'all', label: t.all }, ...countries.map((id) => ({ id, label: getCountry(id) ? <><Flag country={countryOf(id)} className="w-6 h-[18px]" /> {getCountry(id)!.name[lang]}</> : t.otherSaved }))]} />}
            {groups.length > 1 && <Chips<Group | 'all'> label={t.categoryLabel} value={kind} onChange={setGroup} options={[{ id: 'all', label: t.all }, ...groups.map((g) => ({ id: g, label: t.group[g] }))]} />}
          </div>
          <p role="status" className={shown.length === saved.length ? 'sr-only' : 'text-sm text-muted my-3'}>{fill(t.showingRecipes, { count: shown.length })}</p>
          {shown.length ? (
            <div className="mt-3 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {shown.map(({ s, app }) => app ? <RecipeCard key={s.id} recipe={app} bookmark={mark(s.id, app.name[lang])} /> : (
                <article key={s.id} className="press relative bg-white rounded-3xl shadow-soft overflow-hidden">
                  {photoOf(s) ? (
                    <div className="relative"><RecipeImage src={photoOf(s)} alt="" className="w-full aspect-[6/5]" />{s.category === AI_CATEGORY && <span className="absolute left-2.5 bottom-2.5 glass rounded-xl px-2 py-1 text-xs font-semibold text-brand-dark inline-flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" aria-hidden /> {t.aiTag}</span>}</div>
                  ) : <div className="aspect-[6/5] bg-linear-to-br from-sage to-surface text-brand flex flex-col items-center justify-center gap-1.5"><Sparkles className="w-9 h-9" strokeWidth={1.5} aria-hidden />{s.category === AI_CATEGORY && <span className="text-xs font-semibold">{t.aiTag}</span>}</div>}
                  <div className="p-3.5"><h3 className="text-[15px] font-bold leading-snug tracking-tight line-clamp-2"><button type="button" onClick={() => openRecipe(s.id)} className="still text-left after:absolute after:inset-0">{s.title}</button></h3><p className="mt-1 text-[13px] text-muted">{fill(t.ingredientsCount, { count: s.ingredients?.length ?? 0 })}</p></div>
                  {mark(s.id, s.title)}
                </article>
              ))}
            </div>
          ) : (
            <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}><button type="button" onClick={() => { setSearch(''); setCountry('all'); setGroup('all'); }} className={btnSoft}>{t.clearAll}</button></Empty>
          )}
        </>
      )}
      {suggestions}
    </Page>
  );
}
