import { useState } from 'react';
import { readDescription } from '../../lib/description.js';
import { formatDate } from '../../lib/gameFacts.js';
import { GameCover } from '../ui/GameCover.jsx';
import { Icon } from '../ui/Icon.jsx';

const HEADING = 'mb-3 text-[23px] leading-tight md:text-[25px]';

function names(items) {
  return (items ?? []).map((item) => item.name ?? item).join(', ');
}

export function GameTitle({ game }) {
  const year = game.released?.slice(0, 4);
  return (
    <div>
      <h1 className="text-[31px] leading-[1.14] md:text-[44px]">{game.name}</h1>
      <p className="mt-1.5 text-content-muted md:mt-2 md:text-[17px]">
        {[year, names(game.genres)].filter(Boolean).join(' · ')}
      </p>
    </div>
  );
}

export function GameArt({ game }) {
  return (
    <div>
      <GameCover
        entry={{ cover_image_url: game.background_image }}
        className="aspect-video rounded-xl"
      />
      <p className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-[15px] text-content-muted empty:hidden">
        {game.metacritic != null && (
          <span>
            <b className="text-lg font-semibold text-content">
              {game.metacritic}
            </b>{' '}
            Metacritic
          </span>
        )}
        {game.rating > 0 && (
          <span>
            <b className="text-lg font-semibold text-content">
              {game.rating.toFixed(1)}
            </b>{' '}
            of 5 from RAWG players
          </span>
        )}
      </p>
    </div>
  );
}

export function AboutGame({ description }) {
  const [isExpanded, setIsExpanded] = useState(false);
  if (!description?.trim()) return null;
  const { full, short, isLong } = readDescription(description);

  return (
    <section>
      <h2 className={HEADING}>About</h2>
      <div className="max-w-[68ch] space-y-3.5 text-content-muted">
        {(isExpanded ? full : short).map((block, index) =>
          block.heading ? (
            <h3 key={index} className="pt-1 font-semibold text-content">
              {block.heading}
            </h3>
          ) : (
            <p key={index}>{block.text}</p>
          ),
        )}
      </div>
      {isLong && (
        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="link mt-1 h-11"
        >
          {isExpanded ? 'Show less' : 'Read more'}
        </button>
      )}
    </section>
  );
}

function Website({ url }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="link inline-flex items-center gap-1 break-all"
    >
      {url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
      <Icon name="external" size={15} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export function GameFacts({ game, inColumns = false }) {
  const facts = [
    ['Developer', names(game.developers)],
    ['Publisher', names(game.publishers)],
    ['Released', game.released && formatDate(game.released)],
    ['Platforms', names(game.platforms)],
    ['Age rating', game.esrb_rating],
    ['Average playtime', game.playtime > 0 && `${game.playtime} hours`],
    ['Website', game.website && <Website url={game.website} />],
  ].filter(([, value]) => value);
  if (facts.length === 0) return null;

  return (
    <section>
      <h2 className={HEADING}>Details</h2>
      <dl className={inColumns ? 'lg:grid lg:grid-cols-2 lg:gap-x-9' : ''}>
        {facts.map(([label, value]) => (
          <div
            key={label}
            className={`grid grid-cols-[132px_1fr] gap-x-2 border-t border-edge-subtle py-2.5 ${
              inColumns ? 'lg:block' : 'lg:grid-cols-[140px_1fr]'
            }`}
          >
            <dt className="text-[15px] text-content-subtle">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
