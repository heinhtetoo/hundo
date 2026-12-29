import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { summarise } from '../backlog/BacklogSummary.jsx';

const NAMED_AT_MOST = 4;

function plural(count, noun) {
  return `${count.toLocaleString('en-GB')} ${noun}${count === 1 ? '' : 's'}`;
}

function Fact({ children }) {
  return (
    <b className="whitespace-nowrap font-normal text-content">{children}</b>
  );
}

function LetterLink({ to, children }) {
  return (
    <Link
      to={to}
      className="border-b-2 border-control text-content transition-colors hover:border-brand"
    >
      {children}
    </Link>
  );
}

function GameName({ game }) {
  if (!game.rawg_id) return <Fact>{game.title}</Fact>;
  return <LetterLink to={`/games/${game.rawg_id}`}>{game.title}</LetterLink>;
}

function Gathered({ total, hours, since }) {
  return (
    <>
      {since ? (
        <>
          Since <Fact>{since}</Fact> you’ve
        </>
      ) : (
        'You’ve'
      )}{' '}
      gathered <Fact>{plural(total, 'game')}</Fact>
      {hours > 0 && (
        <>
          {' '}
          and played for <Fact>{plural(hours, 'hour')}</Fact>
        </>
      )}
      .
    </>
  );
}

function Started({ total, started, completed }) {
  if (started === 0) {
    return `You haven’t started ${total === 1 ? 'it' : 'one'} yet`;
  }
  if (completed === 0) {
    if (total === 1) return 'You’ve started it';
    return (
      <>
        You’ve started{' '}
        <Fact>{started === total ? 'all' : started} of them</Fact>
      </>
    );
  }
  if (total === 1) return 'You’ve finished it';
  if (completed === started) {
    return (
      <>
        You’ve finished{' '}
        <Fact>{started === 1 ? 'the one' : `all ${started}`}</Fact> you started
      </>
    );
  }
  return (
    <>
      You’ve finished{' '}
      <Fact>
        {completed} of the {started}
      </Fact>{' '}
      you started
    </>
  );
}

function Waiting({ total, started, waiting }) {
  if (waiting === 0 || total === 1) return null;
  return (
    <>
      , and <Fact>{waiting}</Fact> {started > 0 && 'more '}
      {waiting === 1 ? 'is' : 'are'} waiting in the pile
    </>
  );
}

function Rated({ topGames, average }) {
  const [best] = topGames;
  const score = (
    <>
      {best.rating === 8 ? 'an' : 'a'} <Fact>{best.rating}</Fact>
    </>
  );
  if (topGames.length === 1) {
    return (
      <>
        You gave <GameName game={best} /> {score}
      </>
    );
  }
  return (
    <>
      You rate your games <Fact>{average}</Fact> on average.{' '}
      <GameName game={best} /> got {score}
    </>
  );
}

// The server names the longest game without its id, which the link needs.
function findLongest(longest, games) {
  if (!longest || !(longest.hours > 0)) return null;
  const match = games.find(
    (game) =>
      game.title === longest.title &&
      Number(game.hours_played) === longest.hours,
  );
  return { ...longest, rawg_id: match?.rawg_id };
}

function Favourites({ stats, entries }) {
  const topGames = stats.topGames ?? [];
  const longest = findLongest(stats.longestGame, [...topGames, ...entries]);
  if (topGames.length === 0 && !longest) return null;

  const isBestToo =
    longest?.rawg_id && longest.rawg_id === topGames[0]?.rawg_id;
  return (
    <>
      {topGames.length > 0 && (
        <Rated topGames={topGames} average={stats.averageRating} />
      )}
      {longest && (
        <>
          {topGames.length > 0 ? ', and you’ve' : 'You’ve'} spent the longest
          with {isBestToo ? 'it' : <GameName game={longest} />}:{' '}
          <Fact>{plural(longest.hours, 'hour')}</Fact>
        </>
      )}
      .{' '}
    </>
  );
}

// One or two genres, and only when they really are ahead of all the others.
function favouriteGenres(genres = []) {
  const isAhead = (index) =>
    genres[index + 1] && genres[index].count > genres[index + 1].count;
  if (isAhead(1)) return genres.slice(0, 2);
  if (isAhead(0)) return genres.slice(0, 1);
  return [];
}

function Genres({ genres }) {
  if (genres.length === 0) return null;
  return (
    <>
      You pick <Fact>{genres[0].genre}</Fact>
      {genres[1] && (
        <>
          {' '}
          and <Fact>{genres[1].genre}</Fact>
        </>
      )}{' '}
      more than anything else.
    </>
  );
}

function Playing({ games }) {
  const isLong = games.length > NAMED_AT_MOST;
  const named = isLong ? games.slice(0, NAMED_AT_MOST - 1) : games;
  const items = named.map((game) => <GameName key={game.id} game={game} />);
  if (isLong) {
    items.push(
      <LetterLink key="more" to="/backlog?status=playing">
        {games.length - named.length} more
      </LetterLink>,
    );
  }
  return (
    <p>
      Right now you’re playing{' '}
      {items.map((item, index) => (
        <Fragment key={item.key}>
          {index > 0 && (index === items.length - 1 ? ' and ' : ', ')}
          {item}
        </Fragment>
      ))}
      .
    </p>
  );
}

function PlayingSkeleton() {
  return (
    <div className="h-9 w-3/4 rounded-[9px] bg-surface-card motion-safe:animate-pulse" />
  );
}

// Your numbers as a few sentences. Each one is only there when it's true.
export function Letter({ stats, entries = [], isLoadingEntries, since }) {
  const { total, started, completed, hours, counts } = stats
    ? summarise(stats)
    : {};
  const playing = entries.filter((entry) => entry.status === 'playing');
  const genres = favouriteGenres(stats?.genreDistribution);
  const hasFavourites =
    stats?.topGames?.length > 0 || stats?.longestGame?.hours > 0;

  return (
    <div className="mb-[34px] space-y-4 break-words font-serif text-2xl leading-[1.46] text-content-muted md:mb-14 md:space-y-[22px] md:text-[30px] md:leading-[1.42] lg:text-4xl lg:leading-[1.42]">
      {stats && total === 0 && (
        <p>
          {since ? (
            <>
              You joined in <Fact>{since}</Fact>, and your
            </>
          ) : (
            'Your'
          )}{' '}
          pile is still empty. Add a few games and this page will tell you about
          them.
        </p>
      )}
      {total > 0 && (
        <p>
          <Gathered total={total} hours={hours} since={since} />{' '}
          <Started total={total} started={started} completed={completed} />
          <Waiting
            total={total}
            started={started}
            waiting={counts.backlog ?? 0}
          />
          .
        </p>
      )}
      {(hasFavourites || genres.length > 0) && (
        <p>
          <Favourites stats={stats} entries={entries} />
          <Genres genres={genres} />
        </p>
      )}
      {playing.length > 0 && <Playing games={playing} />}
      {isLoadingEntries && counts?.playing > 0 && <PlayingSkeleton />}
    </div>
  );
}
