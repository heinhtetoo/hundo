import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { CHARTS } from '../lib/catalogue.js';

const ONE_DAY = 24 * 60 * 60 * 1000;
const TEN_MINUTES = 10 * 60 * 1000;

async function read(path) {
  const res = await apiFetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json();
}

export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: () => read('/api/v1/games/genres'),
    staleTime: ONE_DAY,
  });
}

export function usePlatforms() {
  return useQuery({
    queryKey: ['platforms'],
    queryFn: () => read('/api/v1/games/platforms'),
    staleTime: ONE_DAY,
  });
}

export function useCharts() {
  return useQuery({
    queryKey: ['charts'],
    queryFn: async () => {
      const { rows } = await read('/api/v1/games/discover');
      return CHARTS.map((chart) => ({
        ...chart,
        games: rows.find((row) => row.slug === chart.slug)?.games ?? [],
      }));
    },
    staleTime: TEN_MINUTES,
  });
}

export function useBrowse({ genre, platform, year, order: { sort, order } }) {
  return useInfiniteQuery({
    queryKey: ['browse', { genre, platform, year, sort, order }],
    queryFn: ({ pageParam = 1 }) => {
      const params = new URLSearchParams({ sort, order, page: pageParam });
      if (genre) params.set('genre', genre);
      if (platform) params.set('platform', platform);
      if (year) params.set('year', year);
      return read(`/api/v1/games/browse?${params}`);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasNext ? pages.length + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}
