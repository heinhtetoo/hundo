import { Link } from 'react-router-dom';
import { GameCover } from '../ui/GameCover.jsx';

const VISIBLE = 12;
const OFFSETS = [0, 10, 4, 16, 7, 0, 13, 5, 18, 2, 9];
const SLACK = 20;

export function GamePile({ entries, onShowAll }) {
  return (
    <>
      <div className="border-b-[5px] border-edge pb-[3px]">
        {entries.slice(0, VISIBLE).map((entry, index) => {
          const offset = OFFSETS[index % OFFSETS.length];
          return (
            <Link
              key={entry.id}
              to={`/games/${entry.rawg_id}`}
              style={{ marginLeft: offset, marginRight: SLACK - offset }}
              className="mb-[3px] flex h-[52px] items-center gap-3.5
                         overflow-hidden rounded-[7px] bg-surface-input pr-4
                         transition-colors hover:bg-edge md:h-[58px]"
            >
              <span className="h-full w-[78px] shrink-0 md:w-[104px]">
                <GameCover entry={entry} className="h-full" />
              </span>
              <h3 className="flex-1 truncate font-serif text-[17px] md:text-lg">
                {entry.title}
              </h3>
              <span className="hidden text-sm text-content-muted sm:block">
                {entry.genres?.[0]?.name}
              </span>
            </Link>
          );
        })}
      </div>
      {entries.length > VISIBLE && (
        <button type="button" onClick={onShowAll} className="link mt-3 py-2">
          Show all {entries.length}
        </button>
      )}
    </>
  );
}
