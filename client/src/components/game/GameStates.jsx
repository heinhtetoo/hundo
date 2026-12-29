import { Link } from 'react-router-dom';
import { backlogAddress } from '../../lib/backlogAddress.js';
import { whoIsSilent } from '../../lib/request.js';
import Button from '../ui/Button.jsx';
import { BROKEN_RING, Message } from '../ui/Message.jsx';

export function GameMissing() {
  return (
    <Message
      title="This game doesn’t exist"
      ring={BROKEN_RING}
      action={
        <Button as={Link} to={backlogAddress()} variant="outline">
          Back to backlog
        </Button>
      }
    >
      The link may be old or mistyped.
    </Message>
  );
}

export function GameNotLoaded({ error, isRetrying, onRetry }) {
  return (
    <div role="alert">
      <Message
        title="This game didn’t load"
        ring={BROKEN_RING}
        action={
          <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? 'Trying again…' : 'Try again'}
          </Button>
        }
      >
        {whoIsSilent(error)} Your backlog is safe.
      </Message>
    </div>
  );
}

export function GameSkeleton() {
  const block = 'rounded-[9px] bg-surface-card motion-safe:animate-pulse';
  return (
    <div
      role="status"
      aria-label="Loading the game"
      className="grid gap-8 pt-2 lg:grid-cols-[1fr_440px] lg:gap-[60px]"
    >
      <div>
        <div className={`${block} h-12 w-3/5`} />
        <div className={`${block} mt-3 h-5 w-2/5`} />
        <div className={`${block} mt-7 h-[300px] lg:h-[430px]`} />
      </div>
      <div className={`${block} hidden h-[248px] lg:block`} />
    </div>
  );
}
