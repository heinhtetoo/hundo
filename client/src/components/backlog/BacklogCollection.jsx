import { STATUSES, STATUS_LABEL } from '../../lib/status.js';
import { TopGenres } from './BacklogSummary.jsx';
import { GamePile } from './GamePile.jsx';
import { GameRow } from './GameRow.jsx';
import { GameTile, MiniTile } from './GameTiles.jsx';

function Section({ title, count, children }) {
  if (count === 0) return null;
  return (
    <section className="mb-8 md:mb-11">
      <h2 className="mb-3 text-[23px] leading-tight md:mb-4 md:text-[25px]">
        {title}{' '}
        <span className="ml-1 font-sans text-[17px] font-medium text-content-subtle">
          {count}
        </span>
      </h2>
      {children}
    </section>
  );
}

function withStatus(entries, status) {
  return entries.filter((entry) => entry.status === status);
}

export function PileAndShelves({ entries, genres, onShowAll }) {
  const pile = withStatus(entries, 'backlog');
  const shelves = ['completed', 'wishlist', 'dropped'].map((status) => ({
    status,
    games: withStatus(entries, status),
  }));
  const hasShelves = shelves.some(({ games }) => games.length > 0);
  const twoColumns = pile.length > 0 && hasShelves;

  return (
    <div className={twoColumns ? 'lg:grid lg:grid-cols-2 lg:gap-14' : ''}>
      {pile.length > 0 && (
        <div className="min-w-0">
          <Section title="The pile" count={pile.length}>
            <GamePile entries={pile} onShowAll={onShowAll} />
          </Section>
          <TopGenres genres={genres} />
        </div>
      )}
      <div className="min-w-0">
        {shelves.map(({ status, games }) => (
          <Section
            key={status}
            title={STATUS_LABEL[status]}
            count={games.length}
          >
            <div
              className={`grid grid-cols-3 gap-x-2.5 gap-y-3.5 md:grid-cols-4 md:gap-4 ${
                twoColumns ? 'lg:grid-cols-3' : ''
              }`}
            >
              {games.map((entry) => (
                <MiniTile key={entry.id} entry={entry} />
              ))}
            </div>
          </Section>
        ))}
        {pile.length === 0 && <TopGenres genres={genres} />}
      </div>
    </div>
  );
}

export function StatusSections({ entries, view }) {
  return STATUSES.map((status) => {
    const games = withStatus(entries, status);
    return (
      <Section
        key={status}
        title={STATUS_LABEL[status]}
        count={games.length}
      >
        {view === 'list' ? (
          games.map((entry) => <GameRow key={entry.id} entry={entry} />)
        ) : (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 md:grid-cols-3 md:gap-x-5 md:gap-y-6 lg:grid-cols-4">
            {games.map((entry) => (
              <GameTile key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </Section>
    );
  });
}
