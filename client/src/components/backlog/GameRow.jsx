import { Link } from 'react-router-dom';
import {
  describeGame,
  describeProgress,
  formatHours,
  formatRating,
} from '../../lib/gameFacts.js';
import { STATUS_LABEL } from '../../lib/status.js';
import { GameCover } from '../ui/GameCover.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';

const FIGURE = 'hidden text-right font-semibold tabular-nums md:block';

export function GameRow({ entry }) {
  return (
    <Link
      to={`/games/${entry.rawg_id}`}
      className="group grid grid-cols-[92px_1fr_auto] items-center gap-3.5
                 border-t border-edge-subtle py-2.5
                 md:grid-cols-[116px_1fr_118px_62px_72px] md:gap-[18px]"
    >
      <GameCover
        entry={entry}
        className="aspect-video rounded-[9px] transition-opacity group-hover:opacity-90"
      />
      <div className="min-w-0">
        <h3 className="font-serif text-[17px] leading-tight md:text-xl">
          {entry.title}
        </h3>
        <span className="mt-0.5 block text-sm text-content-muted md:hidden">
          {describeProgress(entry) || describeGame(entry)}
        </span>
        <span className="mt-0.5 hidden text-sm text-content-muted md:block">
          {describeGame(entry)}
        </span>
      </div>
      <span className="flex items-center gap-2 text-content-muted">
        <StatusMark status={entry.status} />
        <span className="sr-only md:not-sr-only">
          {STATUS_LABEL[entry.status]}
        </span>
      </span>
      <span className={FIGURE}>{formatRating(entry)}</span>
      <span className={FIGURE}>{formatHours(entry)}</span>
    </Link>
  );
}
