import '@testing-library/jest-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameSearch, openGameSearch } from './GameSearch.jsx';

const GAMES = [
  { id: 1, name: 'Emberwake', background_image: null },
  { id: 2, name: 'Embers of Ko', background_image: null },
];

function GamePage() {
  return <p>Game {useParams().id}</p>;
}

function renderSearch(response) {
  vi.stubGlobal('fetch', vi.fn(async () => response));
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <GameSearch />
        <Routes>
          <Route path="/" element={<p>Home</p>} />
          <Route path="/games/:id" element={<GamePage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function found(games) {
  return { ok: true, status: 200, json: async () => ({ games }) };
}

describe('GameSearch', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('opens a result with the arrow keys and Enter', async () => {
    const user = userEvent.setup();
    renderSearch(found(GAMES));

    await user.type(screen.getByRole('combobox'), 'ember');
    await screen.findByRole('option', { name: 'Embers of Ko' });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');

    expect(await screen.findByText('Game 2')).toBeInTheDocument();
  });

  it('says so when no game matches', async () => {
    const user = userEvent.setup();
    renderSearch(found([]));

    await user.type(screen.getByRole('combobox'), 'zzz');

    expect(
      await screen.findByText('No games found for “zzz”'),
    ).toBeInTheDocument();
  });

  it('does not claim there are no games when the search fails', async () => {
    const user = userEvent.setup();
    renderSearch({ ok: false, status: 502, json: async () => ({}) });

    await user.type(screen.getByRole('combobox'), 'ember');
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());

    expect(screen.queryByText(/No games found/)).not.toBeInTheDocument();
  });

  it('opens with the words another part of the page passes on', async () => {
    renderSearch(found(GAMES));

    act(() => openGameSearch('ember'));

    expect(screen.getByRole('combobox')).toHaveValue('ember');
    expect(
      await screen.findByRole('option', { name: 'Emberwake' }),
    ).toBeInTheDocument();
  });
});
