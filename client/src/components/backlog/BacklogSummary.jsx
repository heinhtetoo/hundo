import CompletionRing from '../ui/CompletionRing.jsx';

export function summarise(stats) {
  const counts = stats.statusCounts ?? {};
  const completed = counts.completed ?? 0;
  return {
    counts,
    completed,
    total: Object.values(counts).reduce((sum, count) => sum + count, 0),
    started: completed + (counts.playing ?? 0) + (counts.dropped ?? 0),
    hours: stats.totalHours ?? 0,
    genres: (stats.genreDistribution ?? []).slice(0, 4),
    rate: stats.completionRate ?? 0,
  };
}

function Finished({ summary }) {
  const { completed, started } = summary;
  if (started === 0) return 'No games started yet';
  return `${completed} of ${started} started ${
    started === 1 ? 'game' : 'games'
  } finished`;
}

function totals({ total, hours }) {
  return [`${total} ${total === 1 ? 'game' : 'games'}`, `${hours} hours played`];
}

function Ring({ rate }) {
  return (
    <CompletionRing
      percent={rate}
      size={58}
      thickness={6}
      labelSize={15}
      innerClassName="bg-surface"
    />
  );
}

export function WideSummary({ summary }) {
  return (
    <div className="ml-auto hidden items-center gap-8 md:flex">
      <div className="flex items-center gap-3.5">
        <Ring rate={summary.rate} />
        <p className="max-w-[135px] leading-tight">
          <Finished summary={summary} />
        </p>
      </div>
      <p className="hidden leading-snug text-content-muted lg:block">
        {totals(summary)[0]}
        <br />
        {totals(summary)[1]}
      </p>
    </div>
  );
}

export function CompactSummary({ summary }) {
  return (
    <div className="mb-5 lg:hidden">
      <div className="flex items-center gap-3.5 md:hidden">
        <Ring rate={summary.rate} />
        <p className="leading-snug">
          <Finished summary={summary} />
          <span className="block text-sm text-content-muted">
            {totals(summary).join(', ')}
          </span>
        </p>
      </div>
      <p className="mb-3 hidden text-content-muted md:block">
        {totals(summary).join(', ')}
      </p>
      {summary.genres.length > 0 && (
        <p className="mt-3.5 text-sm text-content-muted">
          Top genres:{' '}
          {summary.genres.map((genre, index) => (
            <span key={genre.genre}>
              {index > 0 && ', '}
              {genre.genre}{' '}
              <b className="font-semibold text-content">{genre.count}</b>
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

export function TopGenres({ genres }) {
  if (genres.length === 0) return null;
  const most = genres[0].count;
  return (
    <section className="mb-11 hidden lg:block">
      <h2 className="mb-4 text-[25px] leading-tight">Top genres</h2>
      <div className="grid grid-cols-2 gap-x-7 gap-y-3.5">
        {genres.map((genre) => (
          <div key={genre.genre}>
            <div className="flex justify-between text-content-muted">
              <span>{genre.genre}</span>
              <b className="font-semibold text-content">{genre.count}</b>
            </div>
            <div className="mt-1 h-[3px] rounded-full bg-surface-input">
              <div
                className="h-full rounded-full bg-content-subtle"
                style={{ width: `${Math.round((genre.count / most) * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
