import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BacklogPage } from './BacklogPage.jsx';

const ERROR_502 = [
  502,
  { error: { message: 'Bad gateway', code: 'UPSTREAM_ERROR' } },
];

const EMPTY_STATS = [
  200,
  {
    stats: {
      statusCounts: {},
      completionRate: 0,
      totalHours: 0,
      genreDistribution: [],
    },
  },
];

function jsonResponse([status, body]) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

function stubBacklogFetch({
  backlog = [200, { entries: [] }],
  stats = EMPTY_STATS,
} = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const url = String(input);
      if (url.includes('/api/v1/backlog')) {
        return jsonResponse(backlog);
      }
      if (url.includes('/api/v1/stats')) {
        return jsonResponse(stats);
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }),
  );
}

function renderBacklog() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <BacklogPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}

describe('BacklogPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the error message when backlog returns 502', async () => {
    stubBacklogFetch({ backlog: ERROR_502 });

    renderBacklog();

    expect(
      await screen.findByText("Your backlog can't be loaded right now."),
    ).toBeInTheDocument();
  });

  it('omits the empty-state message when backlog returns 502', async () => {
    stubBacklogFetch({ backlog: ERROR_502 });

    renderBacklog();

    await waitFor(() => {
      expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    });
    expect(
      screen.queryByText(
        'No games found. Search for a game in the navbar to add it.',
      ),
    ).not.toBeInTheDocument();
  });

  it('marks the stats query as error when stats returns 502', async () => {
    stubBacklogFetch({ stats: ERROR_502 });
    const queryClient = renderBacklog();

    await waitFor(() => {
      expect(queryClient.getQueryState(['stats'])?.status).toBe('error');
    });
  });

  it(
    'renders a playing entry title when backlog returns 200',
    async () => {
      stubBacklogFetch({
        backlog: [
          200,
          {
            entries: [
              { id: 1, rawg_id: 10, title: 'Hades', status: 'playing' },
            ],
          },
        ],
      });

      renderBacklog();

      expect(await screen.findByText('Hades')).toBeInTheDocument();
    },
  );
});
