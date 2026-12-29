import { Link } from 'react-router-dom';
import { describePlatforms } from '../../lib/catalogue.js';
import { GameCover } from '../ui/GameCover.jsx';
import { AddGame } from './AddGame.jsx';

export function DiscoverCard({ game, owned, rank }) {
  const year = game.released?.slice(0, 4);
  const genre = game.genres?.[0]?.name;
  const platforms = describePlatforms(game.platforms);

  return (
    <li className="flex min-w-0 flex-col">
      <Link to={`/games/${game.id}`} className="group mb-2 block">
        <GameCover
          entry={{ cover_image_url: game.background_image }}
          className="aspect-video rounded-[9px] transition-opacity group-hover:opacity-90"
        />
        <h3 className="mt-2.5 line-clamp-3 font-serif text-[17px] leading-tight md:text-xl">
          {rank && <span className="mr-2 text-content-muted">{rank}</span>}
          {game.name}
        </h3>
        <p className="mt-1 text-sm leading-snug text-content-muted">
          {[year, genre].filter(Boolean).join(' · ')}
          {platforms && <span className="block">{platforms}</span>}
        </p>
      </Link>
      <div className="mt-auto flex min-h-[44px] flex-wrap items-center justify-between gap-x-2 text-sm text-content-muted md:text-[15px]">
        <span>
          {game.rating > 0 && (
            <>
              <b className="text-base font-semibold text-content">
                {Number(game.rating).toFixed(1)}
              </b>{' '}
              of 5
            </>
          )}
        </span>
        <AddGame game={game} owned={owned} />
      </div>
    </li>
  );
}

export function DiscoverGrid({ games, owned, ranked = false, className = '' }) {
  return (
    <ul
      className={`grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-8 lg:grid-cols-4 ${className}`}
    >
      {games.map((game, index) => (
        <DiscoverCard
          key={game.id}
          game={game}
          owned={owned}
          rank={ranked ? index + 1 : null}
        />
      ))}
    </ul>
  );
}
