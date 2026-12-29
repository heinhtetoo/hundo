import { Link } from 'react-router-dom';
import { AddGameButton } from '../components/backlog/BacklogStates.jsx';
import { GameList } from '../components/profile/GameList.jsx';
import { GameMarks } from '../components/profile/GameMarks.jsx';
import { GenreBars } from '../components/profile/GenreBars.jsx';
import { Letter } from '../components/profile/Letter.jsx';
import Button from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { NotLoaded } from '../components/ui/NotLoaded.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useStats } from '../hooks/useBacklog.js';
import { useAllEntries } from '../hooks/useGame.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { describeProgress, formatHours } from '../lib/gameFacts.js';

const GENRES_SHOWN = 4;
const TOP_GAMES = 5;
const BLOCK = 'rounded-[9px] bg-surface-card motion-safe:animate-pulse';

function nameFrom(email = '') {
  const handle = email.split('@')[0] || 'player';
  return handle.charAt(0).toUpperCase() + handle.slice(1);
}

function monthOf(timestamp) {
  if (!timestamp) return null;
  return new Date(timestamp).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
}

function LetterSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your numbers"
      className="mb-[34px] space-y-4 md:mb-14"
    >
      <div className={`${BLOCK} h-9`} />
      <div className={`${BLOCK} h-9 w-11/12`} />
      <div className={`${BLOCK} h-9 w-2/3`} />
      <div className={`${BLOCK} h-9 w-10/12`} />
    </div>
  );
}

function MarksSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading your games"
      className={`${BLOCK} h-[300px]`}
    />
  );
}

function Failed({ what, queries }) {
  return (
    <NotLoaded
      what={what}
      onRetry={() => queries.forEach((query) => query.refetch())}
      isRetrying={queries.some((query) => query.isFetching)}
      className="mb-[30px] md:mb-11"
    />
  );
}

function Marks({ entries }) {
  if (entries.data) return <GameMarks entries={entries.data} />;
  if (entries.isLoading) return <MarksSkeleton />;
  return <Failed what="Your games didn’t load." queries={[entries]} />;
}

function Favourites({ stats, entries }) {
  const topGames = stats.topGames ?? [];
  // The list of recent games comes without hours, so take them from the entry.
  const recent = (stats.recentlyCompleted ?? []).map((game) => ({
    ...entries?.find((entry) => entry.rawg_id === game.rawg_id),
    ...game,
  }));
  return (
    <div className="mb-10 grid gap-[34px] empty:hidden md:grid-cols-2 md:gap-10 lg:gap-16">
      <GameList
        title={topGames.length < TOP_GAMES ? 'Your best rated' : 'Your top five'}
        games={topGames}
        describe={formatHours}
        ranked
      />
      <GameList
        title="Recently completed"
        games={recent}
        describe={describeProgress}
      />
    </div>
  );
}

function Details({ stats, entries }) {
  const genres = (stats?.genreDistribution ?? []).slice(0, GENRES_SHOWN);
  const columns = genres.length > 0 ? 'lg:grid-cols-[minmax(0,1fr)_400px]' : '';
  return (
    <>
      <div
        className={`mb-9 grid gap-[34px] md:mb-[46px] lg:gap-16 ${columns}`}
      >
        <Marks entries={entries} />
        <GenreBars genres={genres} />
      </div>
      {stats && <Favourites stats={stats} entries={entries.data} />}
      <Button as={Link} to="/backlog" variant="outline" className="h-[46px]">
        See your backlog
        <Icon name="right" size={17} />
      </Button>
    </>
  );
}

export function ProfilePage() {
  usePageTitle('Profile');
  const { user } = useAuth();
  const statsQuery = useStats();
  const entries = useAllEntries();
  const stats = statsQuery.data?.stats;

  const hasNoStats = statsQuery.isError && !stats;
  const hasNothing = hasNoStats && entries.isError && !entries.data;
  const isEmpty =
    stats && Object.values(stats.statusCounts ?? {}).every((count) => !count);

  return (
    <div className="page pb-10">
      <h1 className="mb-2.5 mt-6 break-words text-[21px] leading-tight text-content-muted md:mb-3.5 md:mt-[46px] md:text-[27px]">
        Hello, {nameFrom(user?.email)}.
      </h1>
      {hasNothing && (
        <Failed
          what="Your profile didn’t load."
          queries={[statsQuery, entries]}
        />
      )}
      {hasNoStats && !hasNothing && (
        <Failed what="Your numbers didn’t load." queries={[statsQuery]} />
      )}
      {statsQuery.isLoading && <LetterSkeleton />}
      {(stats || hasNoStats) && !hasNothing && (
        <Letter
          stats={stats}
          entries={entries.data}
          isLoadingEntries={entries.isLoading}
          since={monthOf(user?.created_at)}
        />
      )}
      {isEmpty && <AddGameButton />}
      {!isEmpty && !hasNothing && <Details stats={stats} entries={entries} />}
    </div>
  );
}
