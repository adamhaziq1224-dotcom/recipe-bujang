import { useMemo, useState } from 'react';
import { Bookmark, CloudOff, RefreshCw, Search, Sparkles } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { Group, groupOf, GROUPS, plain } from '../logic/filters';
import { fill } from '../utils/translations';
import { Confirm } from './Dialog';
import { RecipeCard } from './RecipeCard';
import { btnPrimary, btnSoft, Chips, Empty, Page, PageTitle, SearchField } from './ui';

export function SavedView() {
  const { t, lang, saved, savedState, savedOffline, byId, reloadSaved, unsave, goTab, push } = useApp();
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [group, setGroup] = useState<Group | 'all'>('all');
  const [removing, setRemoving] = useState<{ id: string; title: string } | null>(null);
  const [busy, setBusy] = useState(false);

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

  const confirm = async () => {
    setBusy(true);
    await unsave(removing!.id);
    setBusy(false);
    setRemoving(null);
  };
  const mark = (id: string, title: string) => (
    <button type="button" aria-pressed onClick={() => setRemoving({ id, title })} aria-label={fill(t.unsaveRecipe, { title })} className="absolute top-0.5 right-0.5 w-12 h-12 flex items-center justify-center text-brand">
      <span className="w-9 h-9 rounded-[10px] bg-white border border-line flex items-center justify-center"><Bookmark className="w-5 h-5 fill-brand" aria-hidden /></span>
    </button>
  );

  return (
    <Page>
      <PageTitle title={t.savedRecipesTitle} sub={t.savedRecipesSubtitle} />
      {savedOffline && (
        <div role="status" className="mt-4 bg-sage text-brand-dark rounded-xl pl-4 pr-1 py-1 flex items-center gap-3 text-sm">
          <CloudOff className="w-5 h-5 shrink-0" aria-hidden /> <span className="flex-1">{t.savedOfflineCopy}</span>
          <button type="button" onClick={() => void reloadSaved()} aria-label={t.refresh} className="w-12 h-12 flex items-center justify-center shrink-0"><RefreshCw className="w-5 h-5" aria-hidden /></button>
        </div>
      )}
      {savedState === 'loading' ? (
        <div role="status" aria-label={t.loadingMore} className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">{[1, 2, 3, 4].map((n) => <div key={n} className="h-56 rounded-2xl bg-sage animate-pulse" />)}</div>
      ) : savedState === 'error' ? (
        <div role="alert"><Empty Icon={CloudOff} title={t.savedLoadFailed}><button type="button" onClick={() => void reloadSaved()} className={btnPrimary}>{t.retry}</button></Empty></div>
      ) : !saved.length ? (
        <Empty Icon={Bookmark} title={t.noSavedRecipesTitle} sub={t.noSavedRecipesSub}><button type="button" onClick={() => goTab('explore')} className={btnPrimary}>{t.countryTitle}</button></Empty>
      ) : (
        <>
          <div className="mt-4 space-y-2">
            <SearchField value={search} onChange={setSearch} placeholder={t.savedSearch} />
            {countries.length > 1 && <Chips label={t.countryLabel} value={place} onChange={setCountry} options={[{ id: 'all', label: t.all }, ...countries.map((id) => ({ id, label: getCountry(id)?.name[lang] ?? t.otherSaved }))]} />}
            {groups.length > 1 && <Chips<Group | 'all'> label={t.categoryLabel} value={kind} onChange={setGroup} options={[{ id: 'all', label: t.all }, ...groups.map((g) => ({ id: g, label: t.group[g] }))]} />}
          </div>
          <p role="status" className="text-sm text-muted my-3">{fill(t.showingRecipes, { count: shown.length })}</p>
          {shown.length ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {shown.map(({ s, app }) => app ? <RecipeCard key={s.id} recipe={app} bookmark={mark(s.id, app.name[lang])} /> : (
                <article key={s.id} className="relative bg-white border border-line rounded-2xl overflow-hidden flex">
                  <button type="button" onClick={() => push({ kind: 'recipe', id: s.id })} className="w-full text-left flex flex-col rounded-2xl">
                    <span className="w-full aspect-[6/5] bg-sage text-brand-dark flex flex-col items-center justify-center gap-1.5"><Sparkles className="w-9 h-9" strokeWidth={1.5} aria-hidden />{s.category === 'Bujang AI' && <span className="text-xs">{t.aiTag}</span>}</span>
                    <span className="p-3"><span className="block text-base font-semibold leading-snug line-clamp-2">{s.title}</span><span className="block mt-1 text-[13px] text-muted">{fill(t.ingredientsCount, { count: s.ingredients?.length ?? 0 })}</span></span>
                  </button>
                  {mark(s.id, s.title)}
                </article>
              ))}
            </div>
          ) : (
            <Empty Icon={Search} title={t.noRecipesFound} sub={t.noRecipesSub}><button type="button" onClick={() => { setSearch(''); setCountry('all'); setGroup('all'); }} className={btnSoft}>{t.clearAll}</button></Empty>
          )}
        </>
      )}
      {removing && <Confirm title={t.deleteTitle} text={fill(t.deleteConfirm, { title: removing.title })} yes={t.deleteBtn} no={t.cancel} closeLabel={t.close} busy={busy} onYes={() => void confirm()} onNo={() => setRemoving(null)} />}
    </Page>
  );
}
