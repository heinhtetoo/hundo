import { useState } from 'react';
import GameCard from './GameCard.jsx';

const LIBRARY_FILTERS = ['all', 'completed', 'playing', 'backlog'];

const HEADING_CLS =
  'text-[11px] font-semibold uppercase tracking-[0.1em] text-content-subtle';

function libPillCls(active) {
  return [
    'px-3.5 py-1.5 rounded-md text-xs capitalize transition-colors',
    active
      ? 'bg-brand text-brand-ink font-semibold'
      : 'bg-surface-input border border-edge text-content-muted ' +
        'font-medium hover:text-content',
  ].join(' ');
}

export function ProfileLibrary({ entries = [], counts, total }) {
  const [libFilter, setLibFilter] = useState('all');

  const filteredEntries =
    libFilter === 'all'
      ? entries
      : entries.filter((e) => e.status === libFilter);

  return (
    <div className="flex-1 min-w-0">
      <div className="hidden lg:flex items-center justify-between gap-3 mb-4">
        <span className={HEADING_CLS}>Library</span>
        <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
          {LIBRARY_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setLibFilter(f)}
              className={libPillCls(libFilter === f)}
            >
              {f === 'all' ? `All (${total})` : `${f} (${counts[f] ?? 0})`}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:hidden flex border-b border-edge-subtle mb-4">
        {LIBRARY_FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setLibFilter(f)}
            className={[
              'flex-1 py-3 text-[12px] border-b-2 -mb-px capitalize',
              'transition-colors',
              libFilter === f
                ? 'border-brand text-brand font-semibold'
                : 'border-transparent text-content-faint font-medium',
            ].join(' ')}
          >
            {f === 'all' ? `All (${total})` : `${f} (${counts[f] ?? 0})`}
          </button>
        ))}
      </div>

      {filteredEntries.length === 0 ? (
        <p className="text-content-muted">No games in this view yet.</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {filteredEntries.map((entry) => (
            <GameCard key={entry.id} entry={entry} variant="library" />
          ))}
        </div>
      )}
    </div>
  );
}
