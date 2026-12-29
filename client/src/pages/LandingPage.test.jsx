import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicLayout from '../components/PublicLayout.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { rememberSignedIn, wasSignedIn } from '../lib/sessionHint.js';
import LandingPage from './LandingPage.jsx';

const PLAYER = { id: 1, email: 'player@example.com' };

function answerWith(user) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: user !== null,
      status: user ? 200 : 401,
      json: async () => ({ user }),
    })),
  );
}

function neverAnswer() {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
}

function renderLanding() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <AuthProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
            </Route>
            <Route path="/backlog" element={<p>Backlog page</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function marks() {
  return within(
    screen.getByRole('group', { name: 'Where Thirteen Lanterns stands' }),
  );
}

describe('LandingPage', () => {
  beforeEach(() => localStorage.clear());

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('starts with the sample game being played', () => {
    neverAnswer();

    renderLanding();

    expect(marks().getByRole('button', { pressed: true })).toHaveTextContent(
      'Playing',
    );
  });

  it.each([
    ['Wishlist', 'Someone told you about it.'],
    ['Backlog', 'You bought it in a sale.'],
    ['Completed', 'You finished it.'],
    ['Dropped', 'You put it down.'],
  ])('tells the story for %s when its mark is pressed', async (name, text) => {
    const user = userEvent.setup();
    neverAnswer();
    const { container } = renderLanding();
    const requests = fetch.mock.calls.length;

    await user.click(marks().getByRole('button', { name }));

    expect(container.querySelector('[aria-live]')).toHaveTextContent(text);
    expect(marks().getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(fetch.mock.calls).toHaveLength(requests);
  });

  it('uses one wording for signing up', () => {
    neverAnswer();

    renderLanding();

    const links = screen.getAllByRole('link', { name: 'Create account' });
    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link).toHaveAttribute('href', '/register'));
  });

  it('shows new visitors the page without waiting for the server', () => {
    neverAnswer();

    renderLanding();

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(document.title).toBe('Hundo: keep track of your games');
  });

  it('stays blank for someone who was signed in, then leads on', async () => {
    rememberSignedIn(true);
    answerWith(PLAYER);

    const { container } = renderLanding();

    expect(container).toBeEmptyDOMElement();
    expect(await screen.findByText('Backlog page')).toBeInTheDocument();
  });

  it('shows the page after all when that sign-in has ended', async () => {
    rememberSignedIn(true);
    answerWith(null);

    renderLanding();

    expect(await screen.findByRole('heading', { level: 1 })).toBeVisible();
    expect(wasSignedIn()).toBe(false);
  });

  it('remembers a sign-in for the next visit', async () => {
    answerWith(PLAYER);

    renderLanding();

    await waitFor(() => expect(wasSignedIn()).toBe(true));
  });
});
