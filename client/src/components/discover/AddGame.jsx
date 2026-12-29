import { useEffect, useRef } from 'react';
import { useQuickAdd } from '../../hooks/useQuickAdd.jsx';
import { STATUS_LABEL } from '../../lib/status.js';
import { Icon } from '../ui/Icon.jsx';
import { StatusMark } from '../ui/StatusMark.jsx';

const BUTTON =
  'inline-flex h-11 items-center justify-center gap-1.5 border-[1.5px] ' +
  'border-control font-semibold transition-colors hover:border-content ' +
  'disabled:opacity-60';

// The add button, or your status when the game is already yours. While it
// isn't known which of the two is true, neither is shown.
export function AddGame({ game, owned, round = false }) {
  const add = useQuickAdd(game);
  const statusRef = useRef(null);
  const entry = owned?.get(game.id);
  const wasAddedHere = add.isSuccess;

  // The button is gone after adding, so keep the keyboard's place.
  useEffect(() => {
    if (entry && wasAddedHere && document.activeElement === document.body) {
      statusRef.current?.focus();
    }
  }, [entry, wasAddedHere]);

  if (!owned) return null;
  if (entry) {
    return (
      <span
        ref={statusRef}
        tabIndex={-1}
        className="inline-flex h-11 items-center justify-center gap-[7px] text-content-muted outline-none"
      >
        <StatusMark status={entry.status} size={round ? 15 : 13} />
        <span className={round ? 'sr-only' : ''}>
          {STATUS_LABEL[entry.status]}
        </span>
      </span>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Add ${game.name} to your backlog`}
      disabled={add.isPending}
      onClick={() => add.mutate()}
      className={`${BUTTON} ${
        round ? 'w-11 rounded-full' : 'rounded-[9px] pl-2.5 pr-3.5'
      }`}
    >
      <Icon name="plus" size={round ? 17 : 16} />
      {!round && 'Add'}
    </button>
  );
}
