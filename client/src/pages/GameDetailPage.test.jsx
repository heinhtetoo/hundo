import '@testing-library/jest-dom';
import { StrictMode } from 'react';
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
} from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Link,
  Outlet,
  RouterProvider,
  createMemoryRouter,
} from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { keepDraft } from '../lib/entryDraft.js';
import { GameDetailPage } from './GameDetailPage.jsx';

const GAME = {
  id: 10,
  name: 'Emberwake',
  background_image: null,
  genres: [{ id: 1, name: 'RPG' }],
  platforms: [{ id: 4, name: 'PC' }],
  released: '2023-09-14',
  description_raw: 'A mountain burns.',
  developers: ['Tin Lantern'],
  publishers: [],
  playtime: 48,
};
const ENTRY = {
  id: 1,
  rawg_id: 10,
  status: 'playing',
  rating: 9,
  hours_played: '31.5',
  notes: 'Stuck on the summit.',
};

const PLAYER = { id: 7, email: 'player@example.com' };

function response(status, body = {}) {
  return { ok: status < 300, status, json: async () => body };
}

function stubServer(overrides = {}) {
  const server = {
    game: () => response(200, { game: GAME }),
    entries: () => response(200, { entries: [ENTRY] }),
    change: () => response(200),
    ...overrides,
  };
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input, options) => {
      const url = String(input);
      if (url.includes('/auth/me')) return response(200, { user: PLAYER });
      if (url.includes('/screenshots')) return response(200, { screenshots: [] });
      if (url.includes('/games/')) return server.game();
      if (options?.method) return server.change(options);
      return server.entries();
    }),
  );
  return server;
}

function Shell() {
  return (
    <>
      <Link to="/elsewhere">Go elsewhere</Link>
      <Outlet />
    </>
  );
}

function renderPage(options) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, retryDelay: 0 } },
  });
  const router = createMemoryRouter(
    [
      {
        element: <Shell />,
        children: [
          { path: '/games/:id', element: <GameDetailPage /> },
          { path: '/elsewhere', element: <p>Elsewhere</p> },
        ],
      },
    ],
    { initialEntries: ['/games/10'] },
  );
  render(
    <QueryClientProvider client={client}>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </QueryClientProvider>,
    options,
  );
}

describe('GameDetailPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
    onlineManager.setOnline(true);
  });

  it('opens the saved entry of a game in the backlog', async () => {
    stubServer();

    renderPage();

    expect(await screen.findByLabelText('Notes')).toHaveValue(
      'Stuck on the summit.',
    );
    expect(screen.getByLabelText('Hours played')).toHaveValue(31.5);
    expect(
      screen.getByRole('button', { name: 'Save changes' }),
    ).toBeInTheDocument();
  });

  it('never offers to add a game when the entry could not be loaded', async () => {
    stubServer({ entries: () => response(500) });

    renderPage();

    expect(
      await screen.findByText("Your entry didn’t load"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Add to backlog' }),
    ).not.toBeInTheDocument();
  });

  it.each([
    [404, 'This game doesn’t exist'],
    [502, 'This game didn’t load'],
  ])('explains a %i from the game service', async (status, title) => {
    stubServer({ game: () => response(status) });

    renderPage();

    expect(await screen.findByText(title)).toBeInTheDocument();
  });

  it('asks before leaving with unsaved changes, and can stay', async () => {
    const user = userEvent.setup();
    stubServer();
    renderPage();
    await user.type(await screen.findByLabelText('Notes'), ' Again.');

    await user.click(screen.getByRole('link', { name: 'Go elsewhere' }));
    expect(
      await screen.findByText('Leave without saving?'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Stay here' }));

    expect(screen.getByLabelText('Notes')).toHaveValue(
      'Stuck on the summit. Again.',
    );
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument();
  });

  it('leaves without asking once the changes are saved', async () => {
    const user = userEvent.setup();
    stubServer();
    renderPage();
    await user.type(await screen.findByLabelText('Notes'), ' Again.');
    const save = screen.getByRole('button', { name: 'Save changes' });

    await user.click(save);
    await waitFor(() => expect(save).toBeEnabled());
    await user.click(screen.getByRole('link', { name: 'Go elsewhere' }));

    expect(await screen.findByText('Elsewhere')).toBeInTheDocument();
  });

  it('keeps the changes and says so when saving fails', async () => {
    const user = userEvent.setup();
    stubServer({ change: () => response(500) });
    renderPage();
    await user.type(await screen.findByLabelText('Notes'), ' Again.');

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByText("Your changes weren’t saved. Please try again."),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toHaveValue(
      'Stuck on the summit. Again.',
    );
  });

  it('shows an empty form after a game is removed', async () => {
    const user = userEvent.setup();
    let entries = [ENTRY];
    stubServer({
      entries: () => response(200, { entries }),
      change: () => {
        entries = [];
        return response(200);
      },
    });
    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Remove' }));
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(
      await screen.findByRole('button', { name: 'Add to backlog' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toHaveValue('');
    expect(screen.getByLabelText('Hours played')).toHaveValue(null);
  });

  it('keeps unsaved changes in the tab when the session ends', async () => {
    const user = userEvent.setup();
    stubServer();
    renderPage();
    await user.type(await screen.findByLabelText('Notes'), ' Then I won.');

    window.dispatchEvent(new Event('auth:expired'));

    const draft = JSON.parse(sessionStorage.getItem('hundo:draft'));
    expect(draft).toMatchObject({ userId: PLAYER.id, gameId: GAME.id });
    expect(draft.values.notes).toBe('Stuck on the summit. Then I won.');
  });

  it('gives them back after signing in again, still unsaved', async () => {
    stubServer();
    keepDraft({
      userId: PLAYER.id,
      gameId: GAME.id,
      values: { status: 'completed', rating: 9, notes: 'Then I won.' },
    });

    renderPage();

    expect(
      await screen.findByText(/what you were writing when your session ended/),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Notes')).toHaveValue('Then I won.');
    expect(sessionStorage.getItem('hundo:draft')).toBeNull();
  });

  it('survives React running its effects twice', async () => {
    stubServer();
    keepDraft({
      userId: PLAYER.id,
      gameId: GAME.id,
      values: { status: 'completed', notes: 'Then I won.' },
    });

    renderPage({ wrapper: StrictMode });

    await screen.findByText(/when your session ended/);
    expect(screen.getByLabelText('Notes')).toHaveValue('Then I won.');
  });

  it('never shows them to somebody else', async () => {
    stubServer();
    keepDraft({
      userId: PLAYER.id + 1,
      gameId: GAME.id,
      values: { notes: 'A secret.' },
    });

    renderPage();

    await waitFor(() =>
      expect(sessionStorage.getItem('hundo:draft')).toBeNull(),
    );
    expect(await screen.findByLabelText('Notes')).toHaveValue(
      'Stuck on the summit.',
    );
  });

  it('says that saving waits while you are offline', async () => {
    const user = userEvent.setup();
    stubServer();
    renderPage();
    await user.type(await screen.findByLabelText('Notes'), ' Again.');
    onlineManager.setOnline(false);

    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('You’re offline.')).toBeInTheDocument();
  });
});
