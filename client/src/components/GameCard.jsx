import { Link } from 'react-router-dom';

const GRADIENTS = [
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
  'linear-gradient(135deg,rgb(var(--card)),rgb(var(--line)))',
];

function gradientFor(seed) {
  const s = String(seed ?? '');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

function Hero({ cover, seed, className, children }) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={cover ? undefined : { background: gradientFor(seed) }}
    >
      {cover && (
        <img src={cover} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}
      {children}
    </div>
  );
}

const STATUS_BADGE = {
  completed: { label: '✓ Completed', cls: 'text-status-completed bg-[rgb(var(--completed)_/_0.12)]' },
  playing: { label: '▶ Playing', cls: 'text-status-playing bg-[rgb(var(--playing)_/_0.12)]' },
  backlog: { label: '◦ Backlog', cls: 'text-content-muted bg-[rgb(var(--faint)_/_0.1)]' },
  dropped: { label: '✕ Dropped', cls: 'text-[rgb(var(--dropped))] bg-[rgb(var(--dropped)_/_0.12)]' },
  wishlist: { label: '♡ Wishlist', cls: 'text-[rgb(var(--wishlist))] bg-[rgb(var(--wishlist)_/_0.12)]' },
};

function LibraryCard({ entry }) {
  const completed = entry.status === 'completed';
  const playing = entry.status === 'playing';
  const badge = STATUS_BADGE[entry.status] ?? STATUS_BADGE.backlog;
  const hours = entry.hours_played != null ? `${Number(entry.hours_played)}h` : null;
  const border = completed
    ? 'border-[rgb(var(--completed)_/_0.16)]'
    : playing
      ? 'border-[rgb(var(--playing)_/_0.2)]'
      : 'border-edge';
  return (
    <Link
      to={`/games/${entry.rawg_id}`}
      className={`group block rounded-[10px] overflow-hidden bg-surface-card border ${border} transition-all hover:-translate-y-0.5`}
    >
      <Hero cover={entry.cover_image_url} seed={entry.rawg_id} className="h-[54px]">
        {completed && (
          <div className="absolute top-2 right-2 w-[33px] h-[33px] rounded-full bg-status-completed flex items-center justify-center">
            <span className="text-[8px] font-bold text-brand-ink">100%</span>
          </div>
        )}
        {playing && (
          <span className="absolute top-2.5 right-2.5 w-[9px] h-[9px] rounded-full bg-status-playing shadow-[0_0_8px_rgb(var(--playing)_/_0.9)]" />
        )}
      </Hero>
      <div className="px-3 py-2.5 flex flex-col gap-2">
        <p className="text-[13px] font-semibold text-content truncate">{entry.title}</p>
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-block rounded text-[11px] font-semibold px-2 py-[3px] ${badge.cls}`}>
            {badge.label}
          </span>
          {(completed || playing) && (
            <div className="flex items-center gap-1.5 shrink-0">
              {completed && (
                <span className="text-[11px] font-semibold text-content">
                  {entry.rating ? `★ ${entry.rating}` : '★ —'}
                </span>
              )}
              {hours && <span className="text-[11px] text-content-subtle">{hours}</span>}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

function BrowseCard({ game }) {
  const year = game.released ? game.released.slice(0, 4) : null;
  const genre = game.genres?.[0]?.name;
  const platform =
    game.platforms?.length > 1 ? 'Multi' : game.platforms?.[0]?.name;
  const score =
    game.metacritic ?? (game.rating ? Number(game.rating).toFixed(1) : null);
  const meta = [year, genre].filter(Boolean).join(' · ');
  return (
    <Link
      to={`/games/${game.id}`}
      className="group block bg-surface-card border border-edge rounded-[10px]
                 overflow-hidden transition-all hover:-translate-y-0.5
                 hover:border-control
                 hover:shadow-[0_12px_36px_rgba(0,0,0,0.7)]"
    >
      <Hero cover={game.background_image} seed={game.id} className="aspect-[3/2]">
        {score != null && (
          <span className="absolute top-[7px] right-[7px] rounded-[5px] border border-[rgb(var(--completed)_/_0.45)] bg-[rgb(var(--completed)_/_0.2)] px-2 py-0.5 text-[11px] font-bold text-[rgb(var(--completed))]">
            {score}
          </span>
        )}
        {platform && (
          <span className="absolute top-[7px] left-[7px] rounded-[5px] border border-white/[0.14] bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-white/50">
            {platform}
          </span>
        )}
        <span className="absolute bottom-2 right-2 rounded-md bg-brand px-3 py-1 text-[11px] font-semibold text-brand-ink opacity-0 group-hover:opacity-100 transition-opacity">
          + Add
        </span>
      </Hero>
      <div className="px-3 py-2.5">
        <p className="text-[13px] font-semibold text-content truncate">{game.name}</p>
        {meta && <p className="text-[11px] text-content-subtle mt-0.5">{meta}</p>}
      </div>
    </Link>
  );
}

export default function GameCard({ game, entry }) {
  if (entry) return <LibraryCard entry={entry} />;
  return <BrowseCard game={game} />;
}
