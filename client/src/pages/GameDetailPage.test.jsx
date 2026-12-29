import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Link,
  Outlet,
  RouterProvider,
  createMemoryRouter,
} from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

function renderPage() {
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
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe('GameDetailPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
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
      await screen.findByText("Your entry didn't load"),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Add to backlog' }),
    ).not.toBeInTheDocument();
  });

  it.each([
    [404, "This game doesn't exist"],
    [502, "This game didn't load"],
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
      await screen.findByText("Your changes weren't saved. Please try again."),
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
});
