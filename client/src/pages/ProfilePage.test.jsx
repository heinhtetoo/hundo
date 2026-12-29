import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ProfilePage } from './ProfilePage.jsx';

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  };
}

const ERROR_502 = [
  502,
  { error: { message: 'Bad gateway', code: 'UPSTREAM_ERROR' } },
];

const WREN = {
  id: 1,
  rawg_id: 10,
  title: 'Wren',
  status: 'completed',
  rating: 9,
  hours_played: '25.0',
};
const SALTGLASS = {
  id: 2,
  rawg_id: 20,
  title: 'Saltglass',
  status: 'completed',
};
const KO = { id: 3, rawg_id: 30, title: 'Ko', status: 'backlog' };

const DEFAULT_STATS = {
  stats: {
    statusCounts: { completed: 1, backlog: 0, playing: 0 },
    completionRate: 100,
    totalHours: 25,
    averageRating: 9,
    genreDistribution: [{ genre: 'RPG', count: 1 }],
  },
};
const NOTHING_YET = {
  stats: {
    statusCounts: { completed: 0, backlog: 0, playing: 0 },
    completionRate: 0,
    totalHours: 0,
    averageRating: null,
    genreDistribution: [],
  },
};

function stubProfileFetch({
  stats = [200, DEFAULT_STATS],
  backlog = [200, { entries: [] }],
} = {}) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input) => {
      const url = String(input);
      if (url.includes('/api/v1/auth/me')) {
        return jsonResponse(200, {
          user: { id: 1, email: 'player@example.com' },
        });
      }
      if (url.includes('/api/v1/stats')) {
        const [status, body] = typeof stats === 'function' ? stats(url) : stats;
        return jsonResponse(status, body);
      }
      if (url.includes('/api/v1/backlog')) {
        const [status, body] =
          typeof backlog === 'function' ? backlog(url) : backlog;
        return jsonResponse(status, body);
      }
      throw new Error(`Unexpected fetch: ${url}`);
    }),
  );
}

function renderProfile() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AuthProvider>
          <ProfilePage />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}

describe('ProfilePage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('shows a mark that names a completed entry when queries succeed', async () => {
    stubProfileFetch({ backlog: [200, { entries: [WREN] }] });

    renderProfile();

    expect(
      await screen.findByRole('link', { name: 'Wren, 9/10 · 25 h' }),
    ).toHaveAttribute('href', '/games/10');
  });

  it('leads from each status to the backlog, without the empty ones', async () => {
    stubProfileFetch({ backlog: [200, { entries: [WREN, SALTGLASS, KO] }] });

    renderProfile();

    expect(
      await screen.findByRole('link', { name: 'Completed 2' }),
    ).toHaveAttribute('href', '/backlog?status=completed');
    expect(screen.getByRole('link', { name: 'Backlog 1' })).toHaveAttribute(
      'href',
      '/backlog?status=backlog',
    );
    expect(
      screen.queryByRole('link', { name: /^Dropped/ }),
    ).not.toBeInTheDocument();
  });

  it('moves between the marks of a row with the arrow keys', async () => {
    const user = userEvent.setup();
    stubProfileFetch({ backlog: [200, { entries: [WREN, SALTGLASS, KO] }] });
    renderProfile();
    const row = await screen.findByRole('link', { name: 'Completed 2' });

    row.focus();
    await user.tab();
    expect(document.activeElement).toHaveAccessibleName(/^Wren/);
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toHaveAccessibleName('Saltglass');
    await user.keyboard('{ArrowRight}{Tab}');

    expect(document.activeElement).toHaveAccessibleName('Backlog 1');
  });

  it('names the part that is missing when stats returns 502', async () => {
    stubProfileFetch({
      stats: ERROR_502,
      backlog: [200, { entries: [WREN] }],
    });

    renderProfile();

    expect(
      await screen.findByText("Your numbers didn’t load."),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Wren/ })).toBeInTheDocument();
  });

  it('names the part that is missing when backlog returns 502', async () => {
    stubProfileFetch({ backlog: ERROR_502 });

    renderProfile();

    expect(
      await screen.findByText("Your games didn’t load."),
    ).toBeInTheDocument();
    expect(screen.getByText('25 hours')).toBeInTheDocument();
  });

  it('loads everything from one try again button when both fail', async () => {
    const user = userEvent.setup();
    stubProfileFetch({ stats: ERROR_502, backlog: ERROR_502 });
    renderProfile();
    const note = await screen.findByText("Your profile didn’t load.");
    expect(screen.getAllByRole('alert')).toHaveLength(1);

    stubProfileFetch({ backlog: [200, { entries: [WREN] }] });
    await user.click(within(note).getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('25 hours')).toBeInTheDocument();
    expect(
      await screen.findByRole('link', { name: /^Wren/ }),
    ).toBeInTheDocument();
  });

  it('welcomes a new account and offers to add a game', async () => {
    stubProfileFetch({ stats: [200, NOTHING_YET] });

    renderProfile();

    expect(
      await screen.findByRole('link', { name: 'Add a game' }),
    ).toHaveAttribute('href', '/discover');
    expect(screen.getByText(/pile is still empty/)).toBeInTheDocument();
    expect(screen.queryByText('See your backlog')).not.toBeInTheDocument();
  });

  it('keeps loaded entries on screen when a stats refetch returns 502', async () => {
    let statsResponse = [200, DEFAULT_STATS];
    stubProfileFetch({
      stats: () => statsResponse,
      backlog: [200, { entries: [WREN] }],
    });
    const queryClient = renderProfile();
    expect(
      await screen.findByRole('link', { name: /^Wren/ }),
    ).toBeInTheDocument();
    expect(await screen.findByText('25 hours')).toBeInTheDocument();

    statsResponse = ERROR_502;
    await queryClient.invalidateQueries({ queryKey: ['stats'] });

    await waitFor(() => {
      expect(queryClient.getQueryState(['stats'])?.status).toBe('error');
    });
    expect(screen.getByRole('link', { name: /^Wren/ })).toBeInTheDocument();
    expect(screen.getByText('25 hours')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps loaded entries on screen when a backlog refetch returns 502', async () => {
    let backlogResponse = [200, { entries: [WREN] }];
    stubProfileFetch({ backlog: () => backlogResponse });
    const queryClient = renderProfile();
    expect(
      await screen.findByRole('link', { name: /^Wren/ }),
    ).toBeInTheDocument();

    backlogResponse = ERROR_502;
    await queryClient.invalidateQueries({ queryKey: ['backlog'] });

    await waitFor(() => {
      expect(queryClient.getQueryState(['backlog', 'all'])?.status).toBe(
        'error',
      );
    });
    expect(screen.getByRole('link', { name: /^Wren/ })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
