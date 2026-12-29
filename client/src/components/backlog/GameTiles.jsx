import { Link } from 'react-router-dom';
import { describeGame, describeProgress } from '../../lib/gameFacts.js';
import { GameCover } from '../ui/GameCover.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';

const COVER =
  'aspect-video rounded-[9px] transition-opacity group-hover:opacity-90';

export function GameTile({ entry }) {
  return (
    <Link to={`/games/${entry.rawg_id}`} className="group block min-w-0">
      <GameCover entry={entry} className={COVER} />
      <h3 className="mt-2.5 line-clamp-2 font-serif text-[17px] leading-tight md:text-xl">
        {entry.title}
      </h3>
      <span className="mt-1 flex items-center gap-2 text-sm text-content-muted">
        <StatusMark status={entry.status} size={12} labelled />
        {describeProgress(entry) || describeGame(entry)}
      </span>
    </Link>
  );
}

export function MiniTile({ entry }) {
  return (
    <Link
      to={`/games/${entry.rawg_id}`}
      title={entry.title}
      className="group block min-w-0"
    >
      <GameCover entry={entry} className={COVER} />
      <span className="mt-1.5 flex items-center gap-1.5 text-[13px] md:text-sm">
        <StatusMark status={entry.status} size={11} labelled />
        <span className="flex-1 truncate">{entry.title}</span>
        {entry.rating && (
          <b className="font-semibold text-content-muted">
            <span className="sr-only">rated </span>
            {entry.rating}
          </b>
        )}
      </span>
    </Link>
  );
}
