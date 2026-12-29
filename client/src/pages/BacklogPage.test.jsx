import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
        return jsonResponse(
          typeof backlog === 'function' ? backlog(url) : backlog,
        );
      }
      if (url.includes('/api/v1/stats')) {
        return jsonResponse(typeof stats === 'function' ? stats(url) : stats);
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }),
  );
}

function renderBacklog(initialPath = '/backlog') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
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
      await screen.findByText("Your backlog didn’t load"),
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
        'Your pile starts here',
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
              { id: 1, rawg_id: 10, title: 'Emberwake', status: 'playing' },
            ],
          },
        ],
      });

      renderBacklog();

      expect(await screen.findByText('Emberwake')).toBeInTheDocument();
    },
  );

  it(
    'keeps loaded entries on screen when a backlog refetch returns 502',
    async () => {
      let backlogResponse = [
        200,
        {
          entries: [{ id: 1, rawg_id: 10, title: 'Emberwake', status: 'playing' }],
        },
      ];
      stubBacklogFetch({ backlog: () => backlogResponse });
      const queryClient = renderBacklog();

      expect(await screen.findByText('Emberwake')).toBeInTheDocument();

      backlogResponse = ERROR_502;
      await queryClient.invalidateQueries({ queryKey: ['backlog'] });

      await waitFor(() => {
        const state = queryClient.getQueryState([
          'backlog',
          { activeStatus: null, search: '', sort: 'created_at', order: 'desc' },
        ]);
        expect(state?.status).toBe('error');
      });
      expect(screen.getByText('Emberwake')).toBeInTheDocument();
      expect(
        screen.queryByText("Your backlog didn’t load"),
      ).not.toBeInTheDocument();
    },
  );

  it(
    'shows the error message when switching to a status filter whose fetch returns 502',
    async () => {
      const user = userEvent.setup();
      stubBacklogFetch({
        backlog: (url) => {
          if (url.includes('status=completed')) return ERROR_502;
          if (url.includes('status=playing')) {
            return [
              200,
              {
                entries: [
                  { id: 1, rawg_id: 10, title: 'Emberwake', status: 'playing' },
                ],
              },
            ];
          }
          return [
            200,
            {
              entries: [
                { id: 2, rawg_id: 11, title: 'Saltglass', status: 'wishlist' },
              ],
            },
          ];
        },
      });
      renderBacklog();

      await user.click(await screen.findByRole('button', { name: /^Playing/ }));
      expect(await screen.findByText('Emberwake')).toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: /^Completed/ }));

      expect(
        await screen.findByText("Your backlog didn’t load"),
      ).toBeInTheDocument();
      expect(screen.queryByText('Emberwake')).not.toBeInTheDocument();
    },
  );

  it('invites a new player to add a first game', async () => {
    stubBacklogFetch();

    renderBacklog();

    expect(await screen.findByText('Your pile starts here')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add a game' })).toHaveAttribute(
      'href',
      '/discover',
    );
  });

  it('loads the backlog again from the try again button', async () => {
    const user = userEvent.setup();
    let backlogResponse = ERROR_502;
    stubBacklogFetch({ backlog: () => backlogResponse });
    renderBacklog();
    const retry = await screen.findByRole('button', { name: 'Try again' });

    backlogResponse = [
      200,
      { entries: [{ id: 1, rawg_id: 10, title: 'Emberwake', status: 'playing' }] },
    ];
    await user.click(retry);

    expect(await screen.findByText('Emberwake')).toBeInTheDocument();
  });

  it('requests titles from A to Z when sorting by title', async () => {
    const user = userEvent.setup();
    stubBacklogFetch({
      backlog: [
        200,
        { entries: [{ id: 1, rawg_id: 10, title: 'Emberwake', status: 'backlog' }] },
      ],
    });
    renderBacklog();

    await user.selectOptions(await screen.findByLabelText('Sort by'), 'title');

    await waitFor(() => {
      const urls = fetch.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('sort=title&order=asc'))).toBe(
        true,
      );
    });
  });

  it('restores the filter, search and sort from the address', async () => {
    stubBacklogFetch({
      backlog: [
        200,
        { entries: [{ id: 1, rawg_id: 10, title: 'Emberwake', status: 'wishlist' }] },
      ],
    });

    renderBacklog('/backlog?status=wishlist&search=had&sort=rating');

    expect(
      await screen.findByRole('button', { name: /^Wishlist/ }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByLabelText('Search your games')).toHaveValue('had');
    expect(screen.getByLabelText('Sort by')).toHaveValue('rating');
  });
});
