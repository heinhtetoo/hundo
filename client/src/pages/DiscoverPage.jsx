import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Charts } from '../components/discover/Charts.jsx';
import { DiscoverGrid } from '../components/discover/DiscoverCard.jsx';
import {
  GamesNotLoaded,
  GridSkeleton,
  NothingFits,
} from '../components/discover/DiscoverStates.jsx';
import { Sentence } from '../components/discover/Sentence.jsx';
import Button from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import {
  useBrowse,
  useCharts,
  useGenres,
  usePlatforms,
} from '../hooks/useCatalogue.js';
import { useDiscoverFilters } from '../hooks/useDiscoverFilters.js';
import { useAllEntries } from '../hooks/useGame.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { withdrawUndo } from '../hooks/useQuickAdd.jsx';

// Your games by their catalogue id, or null while that isn't known.
function useOwnedGames() {
  const { data: entries } = useAllEntries();
  return useMemo(
    () =>
      entries ? new Map(entries.map((entry) => [entry.rawg_id, entry])) : null,
    [entries],
  );
}

function MoreGames({ browse }) {
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError } = browse;
  if (!hasNextPage) return null;
  return (
    <div className="flex flex-col items-center gap-3 pt-9">
      {isFetchNextPageError && !isFetchingNextPage && (
        <p role="alert">The next games didn’t load.</p>
      )}
      <Button
        variant="outline"
        className="h-[46px]"
        onClick={() => browse.fetchNextPage()}
        disabled={isFetchingNextPage}
      >
        {isFetchingNextPage && 'Loading…'}
        {!isFetchingNextPage &&
          (isFetchNextPageError ? 'Try again' : 'Load more')}
      </Button>
    </div>
  );
}

function Results({ browse, owned, filters, onClear }) {
  const games = browse.data?.pages.flatMap((page) => page.results) ?? [];
  const isOutdated = browse.isPlaceholderData;
  if (browse.isLoading || (isOutdated && games.length === 0)) {
    return <GridSkeleton />;
  }
  if (browse.isError && !browse.data) {
    return (
      <GamesNotLoaded
        error={browse.error}
        onRetry={browse.refetch}
        isRetrying={browse.isFetching}
      />
    );
  }
  if (games.length === 0) {
    return <NothingFits filters={filters} onClear={onClear} />;
  }
  return (
    <div aria-busy={isOutdated}>
      <DiscoverGrid
        games={games}
        owned={owned}
        className={`transition-opacity ${isOutdated ? 'opacity-50' : ''}`}
      />
      {!isOutdated && <MoreGames browse={browse} />}
    </div>
  );
}

function WholeChart({ list, query, owned, backTo }) {
  const games = query.data?.find(({ slug }) => slug === list.slug)?.games ?? [];
  return (
    <div className="page pb-10">
      <Link
        to={backTo}
        className="mb-1 mt-2.5 inline-flex h-11 items-center gap-2 font-medium text-content-muted hover:text-content md:mt-4"
      >
        <Icon name="left" size={17} />
        Discover
      </Link>
      <h1 className="text-[31px] leading-tight md:text-[44px]">{list.title}</h1>
      <p className="mb-6 mt-1.5 text-content-muted md:mb-8">{list.about}</p>
      {query.isLoading && <GridSkeleton />}
      {query.isError && !query.data && (
        <GamesNotLoaded
          error={query.error}
          onRetry={query.refetch}
          isRetrying={query.isFetching}
        />
      )}
      <DiscoverGrid games={games} owned={owned} ranked />
    </div>
  );
}

export function DiscoverPage() {
  const discover = useDiscoverFilters();
  const charts = useCharts();
  const genres = useGenres();
  const platforms = usePlatforms();
  const browse = useBrowse(discover.filters);
  const owned = useOwnedGames();
  usePageTitle(discover.list?.title ?? 'Discover');

  useEffect(() => withdrawUndo, []);

  if (discover.list) {
    return (
      <WholeChart
        list={discover.list}
        query={charts}
        owned={owned}
        backTo={discover.addressWith(null)}
      />
    );
  }

  return (
    <div className="page pb-10 pt-[18px] lg:pt-[34px]">
      <h1 className="sr-only">Discover</h1>
      <Charts
        query={charts}
        active={discover.chart.slug}
        onChange={discover.setChart}
        addressWith={discover.addressWith}
        owned={owned}
      />
      <Sentence
        filters={discover.filters}
        hasFilters={discover.hasFilters}
        genres={genres}
        platforms={platforms}
        setFilter={discover.setFilter}
        onClear={discover.clearFilters}
      />
      <Results
        browse={browse}
        owned={owned}
        filters={discover.filters}
        onClear={discover.clearFilters}
      />
    </div>
  );
}
