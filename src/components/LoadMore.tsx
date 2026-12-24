import { useState } from 'react';
import { CheckCircle2, CircleAlert, CloudDownload, RefreshCw } from 'lucide-react';
import { DownloadError, DownloadProblem, DownloadStage } from '../data/downloads';
import { fill, Language, Translation, TRANSLATIONS } from '../utils/translations';
import { btnOutline } from './ui';

export const downloadProblem = (p: DownloadProblem, t: Translation) => ({ offline: t.downloadOffline, failed: t.downloadFailed, invalid: t.downloadInvalid })[p];
export const downloadStatus = (s: DownloadStage, t: Translation) =>
  s.stage === 'checking' ? t.checkingRecipes : s.stage === 'downloading' ? fill(t.downloadingRecipes, { percent: s.percent }) : t.savingRecipes;

interface Props {
  /** Whose recipes are added: a country or a collection, in the current language. */
  name: string;
  /** Downloads the next file. Answers how many recipes were new, or null when there is nothing left. */
  load: (report: (stage: DownloadStage) => void) => Promise<number | null>;
  lang: Language;
  onAdded: () => Promise<void>;
}

type State =
  | { kind: 'idle' }
  | { kind: 'busy'; stage: DownloadStage }
  | { kind: 'done'; added: number }
  | { kind: 'complete' }
  | { kind: 'error'; problem: DownloadProblem };

export function LoadMore({ name, load, lang, onAdded }: Props) {
  const t = TRANSLATIONS[lang];
  const [state, setState] = useState<State>({ kind: 'idle' });

  const start = async () => {
    if (state.kind === 'busy') return;
    try {
      const added = await load((stage) => setState({ kind: 'busy', stage }));
      if (added === null) return setState({ kind: 'complete' });
      await onAdded();
      setState({ kind: 'done', added });
    } catch (error) {
      console.warn('Load more failed:', error);
      setState({ kind: 'error', problem: error instanceof DownloadError ? error.problem : 'failed' });
    }
  };

  const busy = state.kind === 'busy' ? state.stage : null;
  const percent = busy?.stage === 'downloading' ? busy.percent : 0;
  const status =
    busy ? downloadStatus(busy, t)
      : state.kind === 'done' ? (state.added ? fill(t.recipesAdded, { count: state.added, country: name }) : t.noNewRecipes)
            : state.kind === 'complete' ? fill(t.noMoreRecipes, { country: name })
              : state.kind === 'error' ? downloadProblem(state.problem, t)
                : t.loadMoreHint;

  return (
    <div className="pt-6 flex flex-col items-center gap-3 text-center">
      {state.kind !== 'complete' && (
        <button type="button" onClick={start} disabled={!!busy} className={`${btnOutline} w-full`}>
          {state.kind === 'error' ? <RefreshCw className="w-5 h-5" aria-hidden /> : <CloudDownload className="w-6 h-6" aria-hidden />}
          {state.kind === 'error' ? t.retry : t.loadMore}
        </button>
      )}
      {busy && (
        <div className="w-full h-2 rounded-full bg-sage overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={busy.stage === 'downloading' ? percent : undefined} aria-label={status}>
          <div className={`h-full bg-brand rounded-full ${busy.stage === 'downloading' ? '' : 'w-1/3 animate-pulse'}`} style={busy.stage === 'downloading' ? { width: `${percent}%` } : undefined} />
        </div>
      )}
      <p role="status" className={`text-sm flex items-center gap-2 max-w-md ${state.kind === 'error' ? 'text-danger' : 'text-muted'}`}>
        {state.kind === 'error' && <CircleAlert className="w-4 h-4 shrink-0" aria-hidden />}
        {(state.kind === 'done' || state.kind === 'complete') && <CheckCircle2 className="w-4 h-4 shrink-0 text-brand" aria-hidden />}
        {status}
      </p>
    </div>
  );
}
