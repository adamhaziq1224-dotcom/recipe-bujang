import { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, RefreshCw } from 'lucide-react';
import type { Country } from '../data/countries';
import { DownloadError, DownloadStage, loadMoreRecipes } from '../data/downloads';
import { fill, Language, TRANSLATIONS } from '../utils/translations';

interface Props {
  country: Country;
  lang: Language;
  onAdded: () => Promise<void>;
}

type State =
  | { kind: 'idle' }
  | { kind: 'busy'; stage: DownloadStage }
  | { kind: 'done'; added: number }
  | { kind: 'complete' }
  | { kind: 'error'; problem: 'offline' | 'failed' | 'invalid' };

export function LoadMore({ country, lang, onAdded }: Props) {
  const t = TRANSLATIONS[lang];
  const name = country.name[lang];
  const [state, setState] = useState<State>({ kind: 'idle' });

  const start = async () => {
    if (state.kind === 'busy') return;
    try {
      const added = await loadMoreRecipes(country.id, (stage) => setState({ kind: 'busy', stage }));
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
    busy?.stage === 'checking' ? t.checkingRecipes
      : busy?.stage === 'downloading' ? fill(t.downloadingRecipes, { percent })
        : busy?.stage === 'saving' ? t.savingRecipes
          : state.kind === 'done' ? (state.added ? fill(t.recipesAdded, { count: state.added, country: name }) : t.noNewRecipes)
            : state.kind === 'complete' ? fill(t.noMoreRecipes, { country: name })
              : state.kind === 'error' ? { offline: t.downloadOffline, failed: t.downloadFailed, invalid: t.downloadInvalid }[state.problem]
                : fill(t.loadMoreHint, { country: name });

  return (
    <div className="border-t border-[#e5e5df] pt-8 flex flex-col items-center gap-3 text-center">
      {state.kind !== 'complete' && (
        <button type="button" onClick={start} disabled={!!busy} className="bg-[#5a5a40] text-white px-7 py-3.5 rounded-full font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60">
          {state.kind === 'error' ? <RefreshCw className="w-5 h-5" aria-hidden /> : <Download className="w-5 h-5" aria-hidden />}
          {state.kind === 'error' ? t.retry : t.loadMore}
        </button>
      )}
      {busy && (
        <div className="w-64 h-2 rounded-full bg-[#e5e5df] overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={busy.stage === 'downloading' ? percent : undefined} aria-label={status}>
          <div className={`h-full bg-[#5a5a40] ${busy.stage === 'downloading' ? '' : 'w-1/3 animate-pulse'}`} style={busy.stage === 'downloading' ? { width: `${percent}%` } : undefined} />
        </div>
      )}
      <p role="status" className={`text-sm flex items-center gap-2 max-w-md ${state.kind === 'error' ? 'text-red-700' : 'text-[#5c5c4e]'}`}>
        {state.kind === 'error' && <AlertCircle className="w-4 h-4 shrink-0" aria-hidden />}
        {(state.kind === 'done' || state.kind === 'complete') && <CheckCircle2 className="w-4 h-4 shrink-0 text-green-700" aria-hidden />}
        {status}
      </p>
    </div>
  );
}
