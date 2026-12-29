import { Link } from 'react-router-dom';
import { GameCover } from '../ui/GameCover.jsx';

function Row({ game, rank, fact }) {
  return (
    <li className="border-t border-edge-subtle">
      <Link
        to={`/games/${game.rawg_id}`}
        className="group flex items-center gap-3.5 py-[11px]"
      >
        {rank && (
          <span className="w-[26px] shrink-0 text-center font-serif text-[27px] leading-none">
            {rank}
          </span>
        )}
        <span className="w-[84px] shrink-0 md:w-[92px]">
          <GameCover
            entry={game}
            className="aspect-video rounded-[7px] transition-opacity group-hover:opacity-90"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="line-clamp-3 break-words font-serif text-[17px] leading-tight md:text-[18.5px]">
            {game.title}
          </span>
          {fact && (
            <span className="mt-0.5 block text-sm text-content-muted">
              {fact}
            </span>
          )}
        </span>
        {rank && (
          <span className="shrink-0 font-serif text-[26px] leading-none">
            {game.rating}
            <span className="text-[15px] text-content-muted">/10</span>
          </span>
        )}
      </Link>
    </li>
  );
}

export function GameList({ title, games = [], describe, ranked = false }) {
  if (games.length === 0) return null;
  const List = ranked ? 'ol' : 'ul';
  return (
    <section className="min-w-0">
      <h2 className="mb-3.5 text-[22px] leading-tight md:text-[25px]">
        {title}
      </h2>
      <List>
        {games.map((game, index) => (
          <Row
            key={game.rawg_id}
            game={game}
            rank={ranked ? index + 1 : null}
            fact={describe(game)}
          />
        ))}
      </List>
    </section>
  );
}
