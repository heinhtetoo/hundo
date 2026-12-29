import { useSearchParams } from 'react-router-dom';
import { CHARTS, ORDERS } from '../lib/catalogue.js';

const FILTERS = ['genre', 'platform', 'year', 'order'];

function findOr(items, matches) {
  return items.find(matches) ?? items[0];
}

// What you asked for lives in the address, so going back from a game keeps it.
export function useDiscoverFilters() {
  const [params, setParams] = useSearchParams();
  const order = findOr(ORDERS, ({ id }) => id === params.get('order'));
  const filters = {
    genre: params.get('genre') ?? '',
    platform: params.get('platform') ?? '',
    year: params.get('year') ?? '',
    order,
  };
  const chart = findOr(CHARTS, ({ slug }) => slug === params.get('chart'));
  const list = CHARTS.find(({ slug }) => slug === params.get('list')) ?? null;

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

  function addressWith(listSlug) {
    const next = new URLSearchParams(params);
    if (listSlug) next.set('list', listSlug);
    else next.delete('list');
    const search = next.toString();
    return search ? `/discover?${search}` : '/discover';
  }

  return {
    filters,
    chart,
    list,
    addressWith,
    hasFilters: FILTERS.some((name) => params.get(name)),
    setFilter: (name, value) =>
      update({ [name]: name === 'order' && value === 'best' ? null : value }),
    clearFilters: () =>
      update(Object.fromEntries(FILTERS.map((name) => [name, null]))),
    setChart: (slug) => update({ chart: slug }),
  };
}
