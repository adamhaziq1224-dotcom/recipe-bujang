import { Bookmark, Compass, CookingPot, House, Sparkles } from 'lucide-react';
import type { Tab } from '../appContext';
import type { Translation } from '../utils/translations';

export const TABS: Tab[] = ['home', 'explore', 'ai', 'pantry', 'saved'];
/** The AI label is the longest in Malay, so its place is wider. */
const WIDTH: Record<Tab, number> = { home: 1, explore: 1, ai: 1.42, pantry: 1, saved: 1 };
const ALL = TABS.reduce((sum, id) => sum + WIDTH[id], 0);
const ICONS = { home: House, explore: Compass, ai: Sparkles, pantry: CookingPot, saved: Bookmark };

/** Floating navigation. The green shape is one full-width layer of which only the chosen part is visible, so it can glide between tabs. */
export function Dock({ tab, t, onPress }: { tab: Tab; t: Translation; onPress: (tab: Tab) => void }) {
  const labels: Record<Tab, string> = { home: t.tabHome, explore: t.tabExplore, ai: t.tabAi, pantry: t.tabPantry, saved: t.tabSaved };
  const before = TABS.slice(0, TABS.indexOf(tab)).reduce((sum, id) => sum + WIDTH[id], 0);
  const left = (before / ALL) * 100;
  const right = 100 - ((before + WIDTH[tab]) / ALL) * 100;
  return (
    <nav aria-label={t.mainMenu} className="dock absolute bottom-3 inset-x-3 z-30">
      <div className="glass max-w-xl mx-auto rounded-[1.75rem] shadow-float ring-1 ring-ink/5 p-1.5">
        <div className="relative h-14 flex">
          <span aria-hidden className="absolute inset-0 bg-sage transition-[clip-path] duration-500 ease-(--spring)" style={{ clipPath: `inset(0 ${right}% 0 ${left}% round 1.35rem)` }} />
          {TABS.map((id) => {
            const Icon = ICONS[id];
            const on = tab === id;
            return (
              <button key={id} type="button" onClick={() => onPress(id)} aria-current={on ? 'page' : undefined} style={{ flex: `${WIDTH[id]} 1 0%` }}
                className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 text-[11.5px] tracking-tight ${on ? 'text-brand font-bold' : 'text-muted font-medium'}`}>
                <Icon key={String(on)} className={`w-6 h-6 ${on ? 'animate-pop fill-brand/15' : id === 'ai' ? 'text-brand' : ''}`} strokeWidth={on ? 2.1 : 1.8} aria-hidden />
                <span className="truncate max-w-full">{labels[id]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
