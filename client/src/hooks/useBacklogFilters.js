import { useSearchParams } from 'react-router-dom';
import { STATUSES } from '../lib/status.js';

export const SORT_OPTIONS = [
  { value: 'created_at', label: 'Date added', order: 'desc' },
  { value: 'title', label: 'Title', order: 'asc' },
  { value: 'rating', label: 'Rating', order: 'desc' },
  { value: 'hours_played', label: 'Hours', order: 'desc' },
];

function naturalOrder(sort) {
  return SORT_OPTIONS.find((option) => option.value === sort).order;
}

function oneOf(allowed, value, fallback) {
  return allowed.includes(value) ? value : fallback;
}

// The filters live in the address, so going back from a game restores them.
export function useBacklogFilters() {
  const [params, setParams] = useSearchParams();
  const sort = oneOf(
    SORT_OPTIONS.map((option) => option.value),
    params.get('sort'),
    'created_at',
  );
  const filters = {
    activeStatus: oneOf(STATUSES, params.get('status'), null),
    search: params.get('search') ?? '',
    sort,
    order: oneOf(['asc', 'desc'], params.get('order'), naturalOrder(sort)),
    view: oneOf(['grid', 'list'], params.get('view'), 'grid'),
  };

  function update(changes) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [name, value] of Object.entries(changes)) {
          if (value) next.set(name, value);
          else next.delete(name);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  return {
    filters,
    setStatus: (status) => update({ status }),
    setSearch: (search) => update({ search }),
    setSort: (value) => update({ sort: value, order: null }),
    toggleOrder: () =>
      update({ order: filters.order === 'asc' ? 'desc' : 'asc' }),
    setView: (view) => update({ view: view === 'grid' ? null : view }),
  };
}
