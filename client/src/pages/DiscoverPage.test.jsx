import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../components/AppLayout.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { DiscoverPage } from './DiscoverPage.jsx';

const ERROR_502 = [
  502,
  { error: { message: 'Bad gateway', code: 'UPSTREAM_ERROR' } },
];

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
} = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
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
      if (url.includes('/api/v1/games/browse')) {
        return jsonResponse(
          typeof browse === 'function' ? browse(url) : browse,
        );
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }),
  );
}

function renderDiscover(queryClient = makeClient()) {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/discover']}>
        <DiscoverPage />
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
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows the unavailable message when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    expect(
      await screen.findByText('The game catalogue is unavailable right now.'),
    ).toBeInTheDocument();
  });

  it('omits the empty-results message when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    await waitFor(() => {
      expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
    });
    expect(
      screen.queryByText('No games found for these filters.'),
    ).not.toBeInTheDocument();
  });

  it('keeps the platform select rendered when browse returns 502', async () => {
    stubDiscoverFetch({ browse: ERROR_502 });

    renderDiscover();

    await screen.findByText('The game catalogue is unavailable right now.');
    expect(screen.getByDisplayValue('All platforms')).toBeInTheDocument();
  });

  it(
    'renders results when the user picks a year after a 502 browse',
    async () => {
      const user = userEvent.setup();
      const targetYear = String(new Date().getFullYear());
      stubDiscoverFetch({
        browse: (url) =>
          url.includes(`year=${targetYear}`)
            ? [200, { results: [{ id: 7, name: 'Hades' }], hasNext: false }]
            : ERROR_502,
      });

      renderDiscover();

      await screen.findByText('The game catalogue is unavailable right now.');
      await user.selectOptions(
        screen.getByDisplayValue('All years'),
        targetYear,
      );

      expect(await screen.findByText('Hades')).toBeInTheDocument();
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
        expect(screen.queryByText('Loading…')).not.toBeInTheDocument();
      });

      expect(
        screen.queryByText('Something went wrong'),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText('The game catalogue is unavailable right now.'),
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
              { results: [{ id: 1, name: 'Elden Ring' }], hasNext: true },
            ],
    });

    renderDiscover(queryClient);

    expect(await screen.findByText('Elden Ring')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Load more' }));
    await waitFor(() => {
      const state = queryClient.getQueryState([
        'browse',
        { genre: '', platform: '', year: '', sort: 'rating', order: 'desc' },
      ]);
      expect(state?.status).toBe('error');
    });

    expect(screen.getByText('Elden Ring')).toBeInTheDocument();
    expect(
      screen.queryByText('The game catalogue is unavailable right now.'),
    ).not.toBeInTheDocument();
  });

  it(
    'renders the game card when browse returns 200 with one result',
    async () => {
      stubDiscoverFetch({
        browse: [
          200,
          { results: [{ id: 1, name: 'Celeste' }], hasNext: false },
        ],
      });

      renderDiscover();

      expect(await screen.findByText('Celeste')).toBeInTheDocument();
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

  it('renders the All genre pill when genres returns 502', async () => {
    stubDiscoverFetch({ genres: ERROR_502 });
    const queryClient = renderDiscover();

    await waitFor(() => {
      expect(queryClient.getQueryState(['genres'])?.status).not.toBe('pending');
    });
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
  });

  it(
    'renders only the All platforms option when platforms returns 502',
    async () => {
      stubDiscoverFetch({ platforms: ERROR_502 });
      const queryClient = renderDiscover();

      await waitFor(() => {
        expect(queryClient.getQueryState(['platforms'])?.status).not.toBe(
          'pending',
        );
      });
      const select = screen.getByDisplayValue('All platforms');
      const options = within(select).getAllByRole('option');
      expect(options).toHaveLength(1);
      expect(options[0]).toHaveTextContent('All platforms');
    },
  );
});
