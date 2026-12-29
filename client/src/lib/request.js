import { apiFetch } from './api.js';

// Reads something from the server. A failure keeps what is known about it.
export async function read(path) {
  const response = await apiFetch(path);
  if (response.ok) return response.json();
  const body = await response.json().catch(() => null);
  const error = new Error(`Failed to load ${path}`);
  error.status = response.status;
  // When the server itself reports trouble with game data, the catalogue behind
  // it is the cause. Without its words, the server isn't answering at all.
  error.isCatalogue =
    path.startsWith('/api/v1/games') &&
    response.status >= 500 &&
    Boolean(body?.error);
  throw error;
}

export function whoIsSilent(error) {
  return error?.isCatalogue
    ? 'The game catalogue isn’t answering.'
    : 'Hundo isn’t answering.';
}
