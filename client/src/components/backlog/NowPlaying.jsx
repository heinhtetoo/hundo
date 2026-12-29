import { Link } from 'react-router-dom';
import { describeProgress } from '../../lib/gameFacts.js';
import { GameCover } from '../ui/GameCover.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';
import { GameTile } from './GameTiles.jsx';

const FEATURED = 3;

function PlayingCard({ entry, lead = false, className }) {
  const progress = describeProgress(entry);
  return (
    <Link
      to={`/games/${entry.rawg_id}`}
      className={`group flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl
                  bg-surface-card ${className}`}
    >
      <GameCover
        entry={entry}
        className="min-h-0 flex-1 transition-opacity group-hover:opacity-90"
      />
      <div className={lead ? 'px-5 py-4' : 'px-3 py-2.5 md:px-5 md:py-3.5'}>
        <h3
          className={`font-serif leading-tight ${
            lead
              ? 'line-clamp-2 text-[26px] md:text-[32px]'
              : 'truncate text-[17px] md:text-xl'
          }`}
        >
          {entry.title}
        </h3>
        <span className="mt-1 flex items-center gap-2 text-sm text-content-muted md:text-[15px]">
          <StatusMark status="playing" labelled={!lead} />
          {[lead && 'Playing', progress].filter(Boolean).join(' · ')}
        </span>
      </div>
    </Link>
  );
}

export function NowPlaying({ entries }) {
  if (entries.length === 0) return null;
  const [lead, ...others] = entries.slice(0, FEATURED);
  const more = entries.slice(FEATURED);
  const columns = others.length > 0 ? 'md:grid-cols-[1fr_31%]' : '';

  return (
    <section aria-label="Now playing" className="mb-6">
      <div className={`grid gap-3 md:h-[360px] md:gap-[18px] lg:h-[440px] ${columns}`}>
        <PlayingCard
          entry={lead}
          lead
          className="h-[270px] md:h-auto"
        />
        {others.length > 0 && (
          <div
            className={`grid min-h-0 min-w-0 gap-3 md:gap-[18px] ${
              others.length > 1
                ? 'grid-cols-2 md:grid-cols-1 md:grid-rows-[repeat(2,minmax(0,1fr))]'
                : ''
            }`}
          >
            {others.map((entry) => (
              <PlayingCard
                key={entry.id}
                entry={entry}
                className="h-[158px] md:h-auto"
              />
            ))}
          </div>
        )}
      </div>
      {more.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-x-3.5 gap-y-5 md:grid-cols-4 md:gap-x-5">
          {more.map((entry) => (
            <GameTile key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </section>
  );
}
