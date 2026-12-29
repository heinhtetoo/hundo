import { Link } from 'react-router-dom';
import { openGameSearch } from '../GameSearch.jsx';
import Button from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { STATUS_LABEL } from '../../lib/status.js';

export function AddGameButton() {
  return (
    <Button as={Link} to="/discover" className="h-11 shrink-0">
      <Icon name="plus" size={17} />
      Add a game
    </Button>
  );
}

function Message({ title, titleAs: Title = 'h1', ring, children, action }) {
  return (
    <div className="flex flex-col items-center py-20 text-center md:py-28">
      <svg aria-hidden width="112" height="112" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="33" fill="none" strokeWidth="17" {...ring} />
      </svg>
      <Title className="mb-2.5 mt-6 text-[29px] leading-tight md:text-[34px]">
        {title}
      </Title>
      <p className="mb-6 max-w-[320px] text-content-muted">{children}</p>
      {action}
    </div>
  );
}

export function EmptyBacklog() {
  return (
    <Message
      title="Your pile starts here"
      ring={{ stroke: 'rgb(var(--text))' }}
      action={<AddGameButton />}
    >
      Add a game you own, or one you&apos;re thinking about. You can sort out
      the rest later.
    </Message>
  );
}

export function BacklogError({ onRetry, isRetrying, titleAs }) {
  return (
    <div role="alert">
      <Message
        title="Your backlog didn't load"
        titleAs={titleAs}
        ring={{ stroke: 'rgb(var(--control))', strokeDasharray: '26 25.8' }}
        action={
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Trying again…' : 'Try again'}
          </Button>
        }
      >
        Your games are safe. This is usually a short connection problem.
      </Message>
    </div>
  );
}

export function NoMatches({ search, status }) {
  const term = search.trim();
  if (!term) {
    return (
      <p className="py-6 text-content-muted">
        Nothing here yet. Games you mark as {STATUS_LABEL[status]} will show up
        here.
      </p>
    );
  }
  return (
    <div className="py-6">
      <h2 className="text-[25px] leading-tight">No games match “{term}”</h2>
      <p className="mb-5 mt-1.5 text-content-muted">
        {status
          ? `Nothing marked ${STATUS_LABEL[status]} has that in its title.`
          : "It's not in your backlog yet."}
      </p>
      <Button variant="outline" onClick={() => openGameSearch(term)}>
        Search all games
      </Button>
    </div>
  );
}

export function BacklogSkeleton() {
  const block = 'rounded-[9px] bg-surface-card motion-safe:animate-pulse';
  return (
    <div role="status" aria-label="Loading your backlog" className="pt-9">
      <div className={`${block} mb-6 h-10 w-52`} />
      <div className={`${block} mb-6 h-[270px] md:h-[360px] lg:h-[440px]`} />
      <div className={`${block} mb-8 h-11`} />
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        {[1, 2, 3, 4].map((tile) => (
          <div key={tile} className={`${block} aspect-video`} />
        ))}
      </div>
    </div>
  );
}
