import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../components/AppLayout.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import {
  ERROR_502,
  makeClient,
  renderDiscover,
  stubDiscoverFetch,
} from '../test/discoverPage.jsx';
import { DiscoverPage } from './DiscoverPage.jsx';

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
});
