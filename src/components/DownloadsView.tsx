import { useState } from 'react';
import { Download, RefreshCw, Trash2 } from 'lucide-react';
import { useApp } from '../appContext';
import { getCountry } from '../data/countries';
import { DownloadError, DownloadStage, loadMoreRecipes } from '../data/downloads';
import { findUpdates, removeDownloads } from '../logic/downloadTools';
import { megabytes, useStorage } from '../logic/useStorage';
import { fill } from '../utils/translations';
import { Confirm } from './Dialog';
import { downloadProblem, downloadStatus } from './LoadMore';
import { btnOutline, btnPrimary, card, Empty, Flag, IconButton, Page } from './ui';

type Check = { kind: 'idle' | 'busy' | 'failed' } | { kind: 'done'; list: { country: string; count: number }[] };

export function DownloadsView() {
  const { t, lang, savedIds, reloadRecipes, showToast } = useApp();
  const { downloaded, recipeBytes } = useStorage();
  const [check, setCheck] = useState<Check>({ kind: 'idle' });
  /** A country id, or "all". */
  const [removing, setRemoving] = useState<string | null>(null);
  const [busy, setBusy] = useState<{ country: string; stage: DownloadStage } | null>(null);

  const countries = [...new Set(downloaded.map((r) => r.country))];
  const look = async () => {
    setCheck({ kind: 'busy' });
    try {
      setCheck({ kind: 'done', list: await findUpdates() });
    } catch (error) {
      console.warn('Update check failed:', error);
      setCheck({ kind: 'failed' });
    }
  };

  const download = async (country: string) => {
    let added = 0;
    try {
      // One country can have several files. Stop when the server has nothing newer.
      for (;;) {
        const n = await loadMoreRecipes(country, (stage) => setBusy({ country, stage }));
        if (n === null) break;
        added += n;
      }
      showToast(added ? fill(t.recipesAdded, { count: added, country: getCountry(country)!.name[lang] }) : t.noNewRecipes);
      setCheck((c) => (c.kind === 'done' ? { ...c, list: c.list.filter((u) => u.country !== country) } : c));
    } catch (error) {
      console.warn('Download failed:', error);
      showToast(downloadProblem(error instanceof DownloadError ? error.problem : 'failed', t), 'error');
    } finally {
      setBusy(null);
      await reloadRecipes();
    }
  };

  const remove = async () => {
    const country = removing === 'all' ? undefined : removing!;
    setRemoving(null);
    try {
      await removeDownloads(savedIds, country);
      await reloadRecipes();
      showToast(t.downloadsCleared);
    } catch (error) {
      console.error('Downloads not removed:', error);
      showToast(t.actionFailed, 'error');
    }
  };

  return (
    <Page title={t.manageDownloads} narrow>
      <h1 className="sr-only">{t.manageDownloads}</h1>
      <section className={`${card} p-4`}>
        <h2 className="text-lg font-semibold">{t.checkUpdates}</h2>
        <p className="text-sm text-muted mb-3">{t.checkUpdatesSub}</p>
        <button type="button" onClick={() => void look()} disabled={check.kind === 'busy' || !!busy} className={`${btnPrimary} w-full`}><RefreshCw className={`w-5 h-5 ${check.kind === 'busy' ? 'animate-spin' : ''}`} aria-hidden /> {check.kind === 'busy' ? t.checkingUpdates : t.checkUpdates}</button>
        <p role="status" className={`text-sm ${check.kind === 'failed' ? 'text-danger' : 'text-muted'} ${check.kind === 'failed' || check.kind === 'done' ? 'mt-3' : ''}`}>
          {check.kind === 'failed' ? t.updatesFailed : check.kind === 'done' ? (check.list.length ? fill(t.updatesFound, { count: check.list.length }) : t.updatesNone) : ''}
        </p>
        {check.kind === 'done' && (
          <ul className="divide-y divide-line">
            {check.list.map(({ country: id, count }) => {
              const country = getCountry(id);
              if (!country) return null;
              const mine = busy?.country === id ? busy.stage : null;
              return (
                <li key={id} className="py-2.5 flex items-center gap-3">
                  <Flag country={country} />
                  <span className="flex-1 min-w-0"><span className="block font-medium">{country.name[lang]}</span><span className="block text-sm text-muted">{mine ? downloadStatus(mine, t) : fill(t.newRecipes, { count })}</span></span>
                  <button type="button" disabled={!!busy} onClick={() => void download(id)} aria-label={`${t.download}: ${country.name[lang]}`} className={`${btnOutline} px-3`}><Download className="w-5 h-5" aria-hidden /></button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <h2 className="text-xl font-semibold tracking-tight mt-6 mb-2">{t.downloadsHeading}</h2>
      {countries.length ? (
        <>
          <ul className={`${card} divide-y divide-line px-4`}>
            {countries.map((id) => {
              const country = getCountry(id)!;
              return (
                <li key={id} className="py-2.5 flex items-center gap-3">
                  <Flag country={country} />
                  <span className="flex-1 min-w-0"><span className="block font-medium">{country.name[lang]}</span><span className="block text-sm text-muted">{fill(t.downloadedCount, { count: downloaded.filter((r) => r.country === id).length })}</span></span>
                  <IconButton Icon={Trash2} label={fill(t.removeCountry, { country: country.name[lang] })} onClick={() => setRemoving(id)} className="text-danger" />
                </li>
              );
            })}
          </ul>
          <p className="text-sm text-muted my-3">{fill(t.storageOfRecipes, { size: megabytes(recipeBytes) })}</p>
          <button type="button" disabled={!!busy} onClick={() => setRemoving('all')} className={`${btnOutline} w-full border-danger text-danger`}><Trash2 className="w-5 h-5" aria-hidden /> {t.removeAllDownloads}</button>
        </>
      ) : <Empty Icon={Download} title={t.noDownloads} />}
      <p className="mt-4 text-sm text-muted leading-relaxed">{t.storageNote}</p>
      {removing && <Confirm title={t.removeDownloadsTitle} text={t.removeDownloadsText} yes={t.deleteBtn} no={t.cancel} closeLabel={t.close} onYes={() => void remove()} onNo={() => setRemoving(null)} />}
    </Page>
  );
}
