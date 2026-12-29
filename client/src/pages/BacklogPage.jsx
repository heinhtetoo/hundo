import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import {
  PileAndShelves,
  StatusSections,
} from '../components/backlog/BacklogCollection.jsx';
import {
  AddGameButton,
  BacklogError,
  BacklogSkeleton,
  EmptyBacklog,
  NoMatches,
} from '../components/backlog/BacklogStates.jsx';
import {
  CompactSummary,
  WideSummary,
  summarise,
} from '../components/backlog/BacklogSummary.jsx';
import { BacklogToolbar } from '../components/backlog/BacklogToolbar.jsx';
import { NowPlaying } from '../components/backlog/NowPlaying.jsx';
import { EVERYTHING, useBacklog, useStats } from '../hooks/useBacklog.js';
import { useBacklogFilters } from '../hooks/useBacklogFilters.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { rememberBacklogSearch } from '../lib/backlogAddress.js';

function Results({ query, filters, summary, onShowAll }) {
  const { data, isLoading, isError, isFetching, refetch } = query;
  const { activeStatus, search, view } = filters;

  if (isLoading) {
    return (
      <p role="status" className="py-6 text-content-muted">
        Loading…
      </p>
    );
  }
  if (isError && !data) {
    return (
      <BacklogError titleAs="h2" onRetry={refetch} isRetrying={isFetching} />
    );
  }

  const entries = data.entries ?? [];
  if (entries.length === 0) {
    return <NoMatches search={search} status={activeStatus} />;
  }
  if (activeStatus || search.trim() || view === 'list') {
    return <StatusSections entries={entries} view={view} />;
  }
  return (
    <PileAndShelves
      entries={entries}
      genres={summary?.genres ?? []}
      onShowAll={onShowAll}
    />
  );
}

export function BacklogPage() {
  usePageTitle('Backlog');
  const { filters, ...actions } = useBacklogFilters();
  const everything = useBacklog(EVERYTHING);
  const query = useBacklog(filters);
  const { data: statsData } = useStats();
  const resultsRef = useRef(null);
  const { search } = useLocation();

  useEffect(() => rememberBacklogSearch(search), [search]);

  if (everything.isLoading) {
    return (
      <div className="page">
        <BacklogSkeleton />
      </div>
    );
  }
  if (everything.isError && !everything.data) {
    return (
      <div className="page">
        <BacklogError
          onRetry={everything.refetch}
          isRetrying={everything.isFetching}
        />
      </div>
    );
  }

  const allEntries = everything.data.entries ?? [];
  if (allEntries.length === 0) {
    return (
      <div className="page">
        <EmptyBacklog />
      </div>
    );
  }

  const playing = allEntries.filter((entry) => entry.status === 'playing');
  const summary = statsData?.stats ? summarise(statsData.stats) : null;

  function showWholePile() {
    actions.setStatus('backlog');
    resultsRef.current?.scrollIntoView?.();
  }

  return (
    <div className="page pb-6">
      <div className="flex items-center justify-between gap-5 pb-4 pt-6 md:gap-8 md:pb-6 md:pt-10">
        <h1 className="text-[31px] leading-tight md:text-[38px]">
          {playing.length > 0 ? 'Keep going' : 'Your backlog'}
        </h1>
        {summary && <WideSummary summary={summary} />}
        <AddGameButton />
      </div>
      <NowPlaying entries={playing} />
      {summary && <CompactSummary summary={summary} />}
      <div ref={resultsRef} className="scroll-mt-20">
        <BacklogToolbar
          filters={filters}
          summary={summary}
          actions={actions}
        />
        <Results
          query={query}
          filters={filters}
          summary={summary}
          onShowAll={showWholePile}
        />
      </div>
    </div>
  );
}
