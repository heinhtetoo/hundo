import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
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

const DEFAULT_STATS = {
  stats: {
    statusCounts: { completed: 1, backlog: 0, playing: 0 },
    completionRate: 100,
    totalHours: 25,
    averageRating: 9,
    genreDistribution: [{ genre: 'RPG', count: 1 }],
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
        return jsonResponse(stats[0], stats[1]);
      }
      if (url.includes('/api/v1/backlog')) {
        return jsonResponse(backlog[0], backlog[1]);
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
}

describe('ProfilePage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it(
    'renders a completed entry title in the library when queries succeed',
    async () => {
      stubProfileFetch({
        backlog: [
          200,
          {
            entries: [
              { id: 1, rawg_id: 10, title: 'Celeste', status: 'completed' },
            ],
          },
        ],
      });

      renderProfile();

      expect(await screen.findByText('Celeste')).toBeInTheDocument();
    },
  );

  it(
    'hides backlog entries when the completed filter pill is clicked',
    async () => {
      const user = userEvent.setup();
      stubProfileFetch({
        stats: [
          200,
          {
            stats: {
              ...DEFAULT_STATS.stats,
              statusCounts: { completed: 1, backlog: 1, playing: 0 },
              completionRate: 50,
            },
          },
        ],
        backlog: [
          200,
          {
            entries: [
              { id: 1, rawg_id: 10, title: 'Celeste', status: 'completed' },
              {
                id: 2,
                rawg_id: 20,
                title: 'Hollow Knight',
                status: 'backlog',
              },
            ],
          },
        ],
      });

      renderProfile();

      expect(await screen.findByText('Hollow Knight')).toBeInTheDocument();
      await user.click(
        screen.getAllByRole('button', { name: 'completed (1)' })[0],
      );

      expect(screen.getByText('Celeste')).toBeInTheDocument();
      expect(screen.queryByText('Hollow Knight')).not.toBeInTheDocument();
    },
  );

  it('shows the error message when stats returns 502', async () => {
    stubProfileFetch({ stats: ERROR_502 });

    renderProfile();

    expect(
      await screen.findByText("Your profile can't be loaded right now."),
    ).toBeInTheDocument();
  });

  it(
    'shows the error message when stats returns 200 and backlog returns 502',
    async () => {
      stubProfileFetch({ backlog: ERROR_502 });

      renderProfile();

      expect(
        await screen.findByText("Your profile can't be loaded right now."),
      ).toBeInTheDocument();
    },
  );
});
