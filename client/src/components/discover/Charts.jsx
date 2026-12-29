import { Link } from 'react-router-dom';
import { GameCover } from '../ui/GameCover.jsx';
import { AddGame } from './AddGame.jsx';
import { NotLoaded } from './DiscoverStates.jsx';

const SHOWN = 5;

function shortDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

const FACT = {
  'top-rated': (game) =>
    game.rating > 0 && `${Number(game.rating).toFixed(1)} of 5`,
  'new-releases': (game) => game.released && shortDate(game.released),
  popular: (game) => game.genres?.[0]?.name,
};

function ChartRow({ game, rank, fact, owned }) {
  return (
    <li className="flex items-center gap-3 border-b border-edge-subtle py-3">
      <Link
        to={`/games/${game.id}`}
        className="group flex min-w-0 flex-1 items-center gap-3"
      >
        <span className="w-[30px] shrink-0 text-center font-serif text-[27px] leading-none">
          {rank}
        </span>
        <span className="w-[84px] shrink-0 lg:w-16 xl:w-[84px]">
          <GameCover
            entry={{ cover_image_url: game.background_image }}
            className="aspect-video rounded-md transition-opacity group-hover:opacity-90"
          />
        </span>
        <div className="min-w-0">
          <h3 className="line-clamp-2 font-serif text-[17px] leading-tight">
            {game.name}
          </h3>
          {fact && <p className="mt-0.5 text-sm text-content-muted">{fact}</p>}
        </div>
      </Link>
      <span className="flex w-11 shrink-0 justify-center">
        <AddGame game={game} owned={owned} round />
      </span>
    </li>
  );
}

function ChartSwitch({ charts, active, onChange }) {
  return (
    <div
      role="group"
      aria-label="Charts"
      className="mb-1 grid auto-cols-fr grid-flow-col overflow-hidden rounded-[10px] border-[1.5px] border-control lg:hidden"
    >
      {charts.map((chart) => (
        <button
          key={chart.slug}
          type="button"
          aria-pressed={chart.slug === active}
          onClick={() => onChange(chart.slug)}
          className={`h-11 border-l-[1.5px] border-control text-[14.5px] font-semibold -outline-offset-2 transition-colors first:border-l-0 ${
            chart.slug === active
              ? 'bg-edge text-content'
              : 'text-content-muted hover:text-content'
          }`}
        >
          {chart.title}
        </button>
      ))}
    </div>
  );
}

function ChartsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading the charts"
      className="mb-9 h-[438px] rounded-[9px] bg-surface-card motion-safe:animate-pulse lg:mb-14 lg:h-[452px]"
    />
  );
}

// Three columns on wide screens; one chart at a time, with a switch, on others.
export function Charts({ query, active, onChange, addressWith, owned }) {
  if (query.isLoading) return <ChartsSkeleton />;
  if (!query.data) {
    return (
      <NotLoaded
        what="The charts didn't load."
        onRetry={query.refetch}
        isRetrying={query.isFetching}
        className="mb-9 lg:mb-14"
      />
    );
  }

  const charts = query.data.filter(({ games }) => games.length > 0);
  if (charts.length === 0) return null;
  const shown = charts.some(({ slug }) => slug === active)
    ? active
    : charts[0].slug;

  return (
    <div className="mb-9 lg:mb-14">
      <ChartSwitch charts={charts} active={shown} onChange={onChange} />
      <div className="lg:grid lg:auto-cols-fr lg:grid-flow-col lg:gap-8 xl:gap-[46px]">
        {charts.map(({ slug, title, games }) => (
          <section
            key={slug}
            className={`min-w-0 ${slug === shown ? '' : 'hidden lg:block'}`}
          >
            <h2 className="sr-only text-2xl leading-tight lg:not-sr-only lg:border-b-[3px] lg:border-content lg:pb-3">
              {title}
            </h2>
            <ol>
              {games.slice(0, SHOWN).map((game, index) => (
                <ChartRow
                  key={game.id}
                  game={game}
                  rank={index + 1}
                  fact={FACT[slug](game)}
                  owned={owned}
                />
              ))}
            </ol>
            {games.length > SHOWN && (
              <Link
                to={addressWith(slug)}
                className="mt-1 inline-flex h-11 items-center"
              >
                <span className="link">
                  See all {games.length}
                  <span className="sr-only"> in {title}</span>
                </span>
              </Link>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
