import { apiFetch } from './api.js';

export async function sendEntry(path, method, body) {
  const res = await apiFetch(path, {
    method,
    ...(body && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  const data = await res.json().catch(() => null);
  if (res.ok) return data?.entry;
  const error = new Error(data?.error?.message ?? 'Request failed');
  error.code = data?.error?.code;
  throw error;
}

export function toNewEntry(game, values) {
  return {
    rawgId: game.id,
    title: game.name,
    coverImageUrl: game.background_image,
    genres: game.genres,
    platforms: game.platforms,
    releaseYear: game.released ? new Date(game.released).getFullYear() : null,
    ...values,
  };
}
