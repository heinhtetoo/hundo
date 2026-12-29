import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { apiFetch } from '../lib/api.js';

const RETRIES = 3;

export function useGame(rawgId) {
  return useQuery({
    queryKey: ['game', rawgId],
    queryFn: async () => {
      const res = await apiFetch(`/api/v1/games/${rawgId}`);
      if (!res.ok) {
        const error = new Error('Failed to load game');
        error.status = res.status;
        throw error;
      }
      return res.json();
    },
    retry: (failures, error) => error.status !== 404 && failures < RETRIES,
  });
}

export function useScreenshots(rawgId) {
  return useQuery({
    queryKey: ['screenshots', rawgId],
    queryFn: async () => {
      const res = await apiFetch(`/api/v1/games/${rawgId}/screenshots`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.screenshots ?? [];
    },
    staleTime: 5 * 60_000,
  });
}

export function useAllEntries() {
  return useQuery({
    queryKey: ['backlog', 'all'],
    queryFn: async () => {
      const res = await apiFetch('/api/v1/backlog');
      if (!res.ok) throw new Error('Failed to load backlog');
      const data = await res.json();
      return data.entries ?? [];
    },
  });
}

async function send(path, method, body) {
  const res = await apiFetch(path, {
    method,
    ...(body && {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  if (res.ok) return;
  const data = await res.json().catch(() => null);
  const error = new Error(data?.error?.message ?? 'Request failed');
  error.code = data?.error?.code;
  throw error;
}

function newEntry(game, values) {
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

// Each mutation finishes only once the backlog has been read again.
export function useEntryMutations(game, entry) {
  const queryClient = useQueryClient();

  function finishWith(message) {
    return () => {
      toast.success(message);
      return queryClient.invalidateQueries({ queryKey: ['backlog'] });
    };
  }

  const add = useMutation({
    mutationFn: (values) =>
      send('/api/v1/backlog', 'POST', newEntry(game, values)),
    onSuccess: finishWith('Added to backlog'),
  });
  const update = useMutation({
    mutationFn: (values) => send(`/api/v1/backlog/${entry.id}`, 'PUT', values),
    onSuccess: finishWith('Entry saved'),
  });
  const remove = useMutation({
    mutationFn: () => send(`/api/v1/backlog/${entry.id}`, 'DELETE'),
    onSuccess: finishWith('Removed from backlog'),
  });

  return { save: entry ? update : add, remove };
}
