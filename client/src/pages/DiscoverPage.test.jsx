import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../components/AppLayout.jsx';
import toast, { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../context/AuthContext.jsx';
import { DiscoverPage } from './DiscoverPage.jsx';

const ERROR_502 = [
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

function makeClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
}

function stubDiscoverFetch({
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

function renderDiscover(queryClient = makeClient(), address = '/discover') {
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

describe('DiscoverPage', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    toast.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the unavailable message when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    expect(
      await screen.findByText("The games didn’t load"),
    ).toBeInTheDocument();
  });

  it('omits the empty-results message when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    await waitFor(() => {
      expect(
        screen.queryByLabelText('Loading games'),
      ).not.toBeInTheDocument();
    });
    expect(
      screen.queryByText(/Nothing fits|No games to show/),
    ).not.toBeInTheDocument();
  });

  it('keeps the platform select rendered when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    await screen.findByText("The games didn’t load");
    expect(screen.getByLabelText('Platform')).toHaveDisplayValue('any platform');
  });

  it(
    'renders results when the user picks a year after a 502 browse',
    async () => {
      const user = userEvent.setup();
      const targetYear = String(new Date().getFullYear());
      stubDiscoverFetch({
        browse: (url) =>
          url.includes(`year=${targetYear}`)
            ? [200, { results: [{ id: 7, name: 'Saltglass' }], hasNext: false }]
            : ERROR_502,
      });

      renderDiscover();

      await screen.findByText("The games didn’t load");
      await user.selectOptions(
        screen.getByLabelText('Year'),
        targetYear,
      );

      expect(await screen.findByText('Saltglass')).toBeInTheDocument();
    },
  );

  it(
    'does not trigger the AppLayout error boundary when browse returns 502',
    async () => {
      stubDiscoverFetch({ browse: ERROR_502 });
      const queryClient = makeClient();
      render(
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={['/discover']}>
            <AuthProvider>
              <Routes>
                <Route element={<AppLayout />}>
                  <Route path="/discover" element={<DiscoverPage />} />
                </Route>
              </Routes>
            </AuthProvider>
          </MemoryRouter>
        </QueryClientProvider>,
      );

      await screen.findByRole('button', { name: 'Sign out' });
      await waitFor(() => {
        expect(
        screen.queryByLabelText('Loading games'),
      ).not.toBeInTheDocument();
      });

      expect(
        screen.queryByText('Something went wrong'),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText("The games didn’t load"),
      ).toBeInTheDocument();
    },
  );

  it('keeps page 1 cards visible when Load more returns 502', async () => {
    const user = userEvent.setup();
    const queryClient = makeClient();
    stubDiscoverFetch({
      browse: (url) =>
        url.includes('page=2')
          ? ERROR_502
          : [
              200,
              { results: [{ id: 1, name: 'Emberwake' }], hasNext: true },
            ],
    });

    renderDiscover(queryClient);

    expect(await screen.findByText('Emberwake')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => {
      const state = queryClient.getQueryState([
        'browse',
        { genre: '', platform: '', year: '', sort: 'rating', order: 'desc' },
      ]);
      expect(state?.status).toBe('error');
    });

    expect(screen.getByText('Emberwake')).toBeInTheDocument();
    expect(screen.getByText("The next games didn’t load.")).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try again' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("The games didn’t load"),
    ).not.toBeInTheDocument();
  });

  it(
    'renders the game card when browse returns 200 with one result',
    async () => {
      stubDiscoverFetch({
        browse: [
          200,
          { results: [{ id: 1, name: 'Wren' }], hasNext: false },
        ],
      });

      renderDiscover();

      expect(await screen.findByText('Wren')).toBeInTheDocument();
    },
  );

  it('marks the genres query as error when genres returns 502', async () => {
    stubDiscoverFetch({ genres: ERROR_502 });
    const queryClient = renderDiscover();

    await waitFor(() => {
      expect(queryClient.getQueryState(['genres'])?.status).toBe('error');
    });
  });

  it(
    'marks the platforms query as error when platforms returns 502',
    async () => {
      stubDiscoverFetch({ platforms: ERROR_502 });
      const queryClient = renderDiscover();

      await waitFor(() => {
        expect(queryClient.getQueryState(['platforms'])?.status).toBe('error');
      });
    },
  );

  it('keeps the sentence whole when genres returns 502', async () => {
    stubDiscoverFetch({ genres: ERROR_502 });

    renderDiscover();

    expect(
      await screen.findByText("The genre choices didn’t load."),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText('Genre')).not.toBeInTheDocument();
    expect(screen.getByText(/Show me all games on/)).toBeInTheDocument();
  });

  it('loads missing platform choices from the try again button', async () => {
    const user = userEvent.setup();
    const server = { platforms: ERROR_502 };
    stubDiscoverFetch(server);
    renderDiscover();
    const note = await screen.findByText("The platform choices didn’t load.");
    expect(screen.queryByLabelText('Platform')).not.toBeInTheDocument();

    stubDiscoverFetch();
    await user.click(within(note).getByRole('button', { name: 'Try again' }));

    const select = await screen.findByLabelText('Platform');
    await waitFor(() =>
      expect(within(select).getAllByRole('option')).toHaveLength(2),
    );
  });

  it('asks for names from A to Z in that order', async () => {
    const user = userEvent.setup();
    stubDiscoverFetch();
    renderDiscover();

    await user.selectOptions(await screen.findByLabelText('Order'), 'A to Z');

    await waitFor(() => {
      const urls = fetch.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('sort=name&order=asc'))).toBe(
        true,
      );
    });
  });

  it('restores what you asked for from the address', async () => {
    stubDiscoverFetch();

    renderDiscover(makeClient(), '/discover?genre=action&platform=4&order=oldest');

    await waitFor(() =>
      expect(screen.getByLabelText('Genre')).toHaveDisplayValue('Action'),
    );
    expect(screen.getByLabelText('Platform')).toHaveDisplayValue('PC');
    expect(screen.getByLabelText('Order')).toHaveDisplayValue('oldest first');
  });

  it('shows your status on games you have, not an add button', async () => {
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: [
        200,
        { entries: [{ id: 9, rawg_id: 1, status: 'completed' }] },
      ],
    });

    renderDiscover();

    expect(await screen.findByText('Completed')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Add Wren/ }),
    ).not.toBeInTheDocument();
  });

  it('offers no add button while your games are unknown', async () => {
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: ERROR_502,
    });

    renderDiscover();

    expect(await screen.findByText('Wren')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Add/ }),
    ).not.toBeInTheDocument();
  });

  it('adds a game with one click and takes it back with Undo', async () => {
    const user = userEvent.setup();
    const deleted = [];
    let entries = [];
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: (url, options) => {
        if (options?.method === 'POST') {
          entries = [{ id: 9, rawg_id: 1, status: 'backlog' }];
          return [201, { entry: entries[0] }];
        }
        if (options?.method === 'DELETE') {
          deleted.push(url);
          entries = [];
          return [200, {}];
        }
        return [200, { entries }];
      },
    });
    renderDiscover();

    await user.click(
      await screen.findByRole('button', { name: 'Add Wren to your backlog' }),
    );
    expect(await screen.findByText('Backlog')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Undo' }));

    expect(
      await screen.findByRole('button', { name: 'Add Wren to your backlog' }),
    ).toBeInTheDocument();
    expect(deleted).toEqual([expect.stringMatching(/\/backlog\/9$/)]);
  });

  it('keeps the rest of the page when the charts fail', async () => {
    stubDiscoverFetch({
      charts: ERROR_502,
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
    });

    renderDiscover();

    expect(
      await screen.findByText("The charts didn’t load."),
    ).toBeInTheDocument();
    expect(await screen.findByText('Wren')).toBeInTheDocument();
  });
});
