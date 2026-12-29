import Button from '../ui/Button.jsx';
import { BROKEN_RING, Message } from '../ui/Message.jsx';

// A part of the page that couldn't load, without hiding the rest.
export function NotLoaded({ what, onRetry, isRetrying, className = '' }) {
  return (
    <p
      role="alert"
      className={`flex flex-wrap items-center gap-x-3 rounded-[9px] border-[1.5px] border-edge px-4 py-1.5 text-content-muted ${className}`}
    >
      {what}
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="link h-11"
      >
        {isRetrying ? 'Trying again…' : 'Try again'}
      </button>
    </p>
  );
}

export function GamesNotLoaded({ onRetry, isRetrying }) {
  return (
    <div role="alert">
      <Message
        title="The games didn't load"
        titleAs="h2"
        ring={BROKEN_RING}
        action={
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Trying again…' : 'Try again'}
          </Button>
        }
      >
        The game catalogue isn&apos;t answering. Your backlog is safe.
      </Message>
    </div>
  );
}

const HOW_MANY = {
  1: 'Nothing fits that',
  2: 'Nothing fits both',
  3: 'Nothing fits all three',
};

export function NothingFits({ filters, onClear }) {
  const { genre, platform, year } = filters;
  const chosen = [genre, platform, year].filter(Boolean).length;
  const suggestion = year ? 'any year' : 'another choice';
  return (
    <div className="pb-10">
      <h2 className="text-[25px] leading-tight">
        {HOW_MANY[chosen] ?? 'No games to show'}
      </h2>
      <p className="mb-5 mt-1.5 text-content-muted">
        Try {suggestion}, or start over.
      </p>
      <Button variant="outline" onClick={onClear}>
        Start over
      </Button>
    </div>
  );
}

export function GridSkeleton() {
  const block = 'rounded-[9px] bg-surface-card motion-safe:animate-pulse';
  return (
    <div
      role="status"
      aria-label="Loading games"
      className="grid grid-cols-2 gap-x-3.5 gap-y-6 md:grid-cols-3 md:gap-x-5 md:gap-y-8 lg:grid-cols-4"
    >
      {[1, 2, 3, 4, 5, 6, 7, 8].map((tile) => (
        <div key={tile}>
          <div className={`${block} aspect-video`} />
          <div className={`${block} mt-3 h-5 w-3/4`} />
          <div className={`${block} mt-2 h-4 w-1/2`} />
        </div>
      ))}
    </div>
  );
}
