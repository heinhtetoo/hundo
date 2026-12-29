import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';

export const EVERYTHING = {
  activeStatus: null,
  search: '',
  sort: 'created_at',
  order: 'desc',
};

export function useBacklog({ activeStatus, search, sort, order }) {
  return useQuery({
    queryKey: ['backlog', { activeStatus, search, sort, order }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (activeStatus) params.set('status', activeStatus);
      if (search.trim()) params.set('search', search.trim());
      if (sort) params.set('sort', sort);
      params.set('order', order);
      const res = await apiFetch(`/api/v1/backlog?${params}`);
      if (!res.ok) throw new Error('Failed to load backlog');
      return res.json();
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const res = await apiFetch('/api/v1/stats');
      if (!res.ok) throw new Error('Failed to load stats');
      return res.json();
    },
  });
}
