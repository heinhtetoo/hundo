const KEY = 'hundo:draft';

function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; then nothing was kept either.
  }
}

// Holds one unsaved entry in this tab, for the time it takes to sign in again.
export function keepDraft({ userId, gameId, values }) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ userId, gameId, values }));
  } catch {
    // Without storage there is nothing better to offer.
  }
}

// Only the person who wrote a draft gets it back. Anyone else's visit ends it.
export function recallDraft({ userId, gameId }) {
  const draft = readDraft();
  if (!draft) return null;
  if (draft.userId !== userId) {
    clearDraft();
    return null;
  }
  return draft.gameId === gameId ? draft.values : null;
}

export function hasDraftFor(pathname = '') {
  const draft = readDraft();
  return draft !== null && pathname === `/games/${draft.gameId}`;
}
