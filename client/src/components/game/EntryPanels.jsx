import { formatHours, formatRating } from '../../lib/gameFacts.js';
import { STATUS_LABEL } from '../../lib/status.js';
import Button from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { Modal } from '../ui/Modal.jsx';
import { RatingDots } from '../ui/RatingBar.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';

const PANEL = 'rounded-[14px] bg-surface-card';

export function EntryCard({ title, children, wide = false }) {
  return (
    <section
      className={`${PANEL} ${wide ? 'p-6 lg:px-[34px] lg:py-[30px]' : 'p-6'}`}
    >
      <h2 className="mb-4 text-[25px] leading-tight">{title}</h2>
      {children}
    </section>
  );
}

// The short version on phones; the full form opens from its button.
export function EntryBrief({ entry, onOpen }) {
  if (!entry) {
    return (
      <section aria-label="Your entry" className={`${PANEL} p-[18px]`}>
        <p className="mb-3 text-content-muted">Not in your backlog yet.</p>
        <Button onClick={onOpen} className="h-[46px] w-full">
          <Icon name="plus" size={17} />
          Add to backlog
        </Button>
      </section>
    );
  }

  const facts = [formatRating(entry) ?? 'Not rated', formatHours(entry)];
  return (
    <section aria-label="Your entry" className={`${PANEL} p-[18px]`}>
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2.5 text-[21px]">
          <StatusMark status={entry.status} size={17} />
          {STATUS_LABEL[entry.status]}
        </h2>
        <Button variant="outline" onClick={onOpen} className="h-11">
          Edit
        </Button>
      </div>
      {entry.rating && (
        <div className="mt-2.5">
          <RatingDots value={entry.rating} />
        </div>
      )}
      <p className="mt-1.5 text-content-muted">
        {facts.filter(Boolean).join(' · ')}
        {entry.hours_played != null && ' played'}
      </p>
      {entry.notes && (
        <p className="mt-3 line-clamp-[8] whitespace-pre-line border-t border-edge pt-3 font-serif text-[17px] leading-snug">
          {entry.notes}
        </p>
      )}
    </section>
  );
}

export function EntrySheet({ title, gameName, onClose, children }) {
  return (
    <Modal
      label={title}
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-surface p-0"
    >
      <div className="sticky top-0 z-10 flex h-[60px] items-center justify-between border-b border-edge-subtle bg-surface px-[18px]">
        <h2 className="text-[22px]">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-2.5 flex h-11 w-11 items-center justify-center"
        >
          <Icon name="close" size={24} />
        </button>
      </div>
      <div className="mx-auto max-w-lg px-[18px] pb-8 pt-4">
        <p className="mb-4 text-content-muted">{gameName}</p>
        {children}
      </div>
    </Modal>
  );
}

export function LeaveQuestion({ gameName, onStay, onLeave }) {
  return (
    <Modal
      label="Leave without saving?"
      onClose={onStay}
      className="m-auto w-[440px] max-w-[calc(100vw-36px)] rounded-[14px] border border-control bg-surface-card p-6 md:p-7"
    >
      <h2 className="text-[25px] leading-tight">Leave without saving?</h2>
      <p className="mb-5 mt-2 text-content-muted">
        Your changes to {gameName} haven&apos;t been saved.
      </p>
      <div className="flex gap-2.5">
        <Button onClick={onStay} autoFocus>
          Stay here
        </Button>
        <Button variant="outline" onClick={onLeave}>
          Leave
        </Button>
      </div>
    </Modal>
  );
}

export function EntryNotLoaded({ isLoading, isRetrying, onRetry }) {
  if (isLoading) {
    return (
      <p role="status" className={`${PANEL} p-6 text-content-muted`}>
        Loading your entry…
      </p>
    );
  }
  return (
    <section role="alert" className={`${PANEL} p-6`}>
      <h2 className="text-[25px] leading-tight">Your entry didn&apos;t load</h2>
      <p className="mb-4 mt-1.5 text-content-muted">
        We can&apos;t tell yet whether this game is in your backlog.
      </p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Trying again…' : 'Try again'}
      </Button>
    </section>
  );
}
