import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { StatusMark } from '../components/ui/StatusMark.jsx';
import { sendEntry, toNewEntry } from '../lib/entries.js';

const TIME_TO_UNDO = 8000;
const openOffers = new Set();

// Undo deletes the whole entry, so it is only offered where nothing can have
// been written in it yet: not after moving on to the game's own page.
export function withdrawUndo() {
  openOffers.forEach((toastId) => toast.dismiss(toastId));
  openOffers.clear();
}

function AddedMessage({ name, onUndo }) {
  const [isUndone, setIsUndone] = useState(false);

  // The message fades out slowly enough to be clicked twice.
  function handleClick() {
    setIsUndone(true);
    onUndo();
  }

  return (
    <span className="flex items-center gap-3">
      <span>{name} is in your backlog</span>
      <button
        type="button"
        onClick={handleClick}
        disabled={isUndone}
        className="link -my-2 px-1 py-2"
      >
        Undo
      </button>
    </span>
  );
}

// Adds a game with one click, and offers to take it back.
export function useQuickAdd(game) {
  const queryClient = useQueryClient();
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ['backlog'] });

  async function undo(entryId, toastId) {
    toast.dismiss(toastId);
    try {
      await sendEntry(`/api/v1/backlog/${entryId}`, 'DELETE');
      toast.success('Removed from backlog');
    } catch {
      toast.error("The game wasn't removed. Please try again.");
    }
    refresh();
  }

  return useMutation({
    mutationFn: () =>
      sendEntry(
        '/api/v1/backlog',
        'POST',
        toNewEntry(game, { status: 'backlog' }),
      ),
    onSuccess: (entry) => {
      const toastId = toast(
        (message) => (
          <AddedMessage
            name={game.name}
            onUndo={() => undo(entry.id, message.id)}
          />
        ),
        {
          duration: TIME_TO_UNDO,
          icon: <StatusMark status="backlog" size={16} />,
        },
      );
      openOffers.add(toastId);
      return refresh();
    },
    onError: (error) => {
      if (error.code === 'ALREADY_IN_BACKLOG') {
        toast(`${game.name} is already in your backlog`);
        refresh();
      } else {
        toast.error(`${game.name} wasn't added. Please try again.`);
      }
    },
  });
}
