import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { Toaster } from 'react-hot-toast';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { DiscoverPage } from '../pages/DiscoverPage.jsx';

export const ERROR_502 = [
  502,
  { error: { message: 'Bad gateway', code: 'UPSTREAM_ERROR' } },
];

// jsdom has no matchMedia, which the messages ask about reduced motion.
window.matchMedia = () => ({ matches: false });

function jsonResponse([status, body]) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

export function makeClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

export function stubDiscoverFetch({
  browse = [200, { results: [], hasNext: false }],
  genres = [200, { genres: [{ id: 1, name: 'Action', slug: 'action' }] }],
  platforms = [200, { platforms: [{ id: 4, name: 'PC' }] }],
  charts = [200, { rows: [] }],
  backlog = [200, { entries: [] }],
} = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input, options) => {
      const url = String(input);
      if (url.includes('/api/v1/auth/me')) {
        return jsonResponse([
          200,
          { user: { id: 1, email: 'player@example.com' } },
        ]);
      }
      if (url.includes('/api/v1/games/genres')) {
        return jsonResponse(genres);
      }
      if (url.includes('/api/v1/games/platforms')) {
        return jsonResponse(platforms);
      }
      if (url.includes('/api/v1/games/discover')) {
        return jsonResponse(charts);
      }
      if (url.includes('/api/v1/backlog')) {
        return jsonResponse(
          typeof backlog === 'function' ? backlog(url, options) : backlog,
        );
      }
      if (url.includes('/api/v1/games/browse')) {
        return jsonResponse(
          typeof browse === 'function' ? browse(url) : browse,
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }),
  );
}

export function renderDiscover(queryClient = makeClient(), address = '/discover') {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[address]}>
        <DiscoverPage />
        <Toaster />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}
