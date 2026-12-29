import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast, { Toaster } from 'react-hot-toast';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { NotFoundPage } from '../pages/NotFoundPage.jsx';
import { AnyLayout } from './AnyLayout.jsx';
import { AppLayout } from './AppLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

const PLAYER = { id: 1, email: 'player@example.com' };

function answer(status, body = {}) {
  return async () => ({
    ok: status < 300,
    status,
    json: async () => body,
  });
}

function offline() {
  return async () => {
    throw new TypeError('Failed to fetch');
  };
}

function stubServer(answers) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url) => {
      const name = String(url).split('/').pop();
      return (answers[name] ?? answer(200, {}))();
    }),
  );
}

function renderAt(address) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[address]}>
        <AuthProvider>
          <Routes>
            <Route element={<AppLayout />}>
              <Route
                path="/backlog"
                element={
                  <ProtectedRoute>
                    <p>Backlog page</p>
                  </ProtectedRoute>
                }
              />
            </Route>
            <Route element={<AnyLayout />}>
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
          <Toaster />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  window.matchMedia = () => ({ matches: false });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  localStorage.clear();
  toast.remove();
});

describe('an unknown address', () => {
  it('leads signed-in people back to their backlog', async () => {
    stubServer({ me: answer(200, { user: PLAYER }) });

    renderAt('/nothing/here');

    expect(
      await screen.findByRole('heading', { name: /isn’t in the pile/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to backlog' }),
    ).toHaveAttribute('href', '/backlog');
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  it('leads everyone else to the start page', async () => {
    stubServer({ me: answer(401), refresh: answer(401) });

    renderAt('/nothing/here');

    expect(
      await screen.findByRole('link', { name: 'Go to the start page' }),
    ).toHaveAttribute('href', '/');
  });
});

describe('arriving while the server is down', () => {
  it.each([
    ['it fails', { me: answer(500) }],
    ['there is no connection', { me: offline() }],
    ['the pass can’t be renewed', { me: answer(401), refresh: offline() }],
  ])('says so instead of asking to sign in: %s', async (_, answers) => {
    localStorage.setItem('hundo:was-signed-in', 'yes');
    stubServer(answers);

    renderAt('/backlog');

    expect(
      await screen.findByRole('heading', { name: 'Hundo isn’t answering' }),
    ).toBeInTheDocument();
    expect(localStorage.getItem('hundo:was-signed-in')).toBe('yes');
  });

  it('carries on once the server is back', async () => {
    const user = userEvent.setup();
    stubServer({ me: answer(500) });
    renderAt('/backlog');
    const button = await screen.findByRole('button', { name: 'Try again' });

    stubServer({ me: answer(200, { user: PLAYER }) });
    await user.click(button);

    expect(await screen.findByText('Backlog page')).toBeInTheDocument();
  });

  it('tries by itself when the connection is back', async () => {
    stubServer({ me: offline() });
    renderAt('/backlog');
    await screen.findByRole('button', { name: 'Try again' });

    stubServer({ me: answer(200, { user: PLAYER }) });
    act(() => window.dispatchEvent(new Event('online')));

    expect(await screen.findByText('Backlog page')).toBeInTheDocument();
  });
});

describe('a slow start', () => {
  it('shows nothing, then a ring, then words', () => {
    vi.useFakeTimers();
    stubServer({ me: () => new Promise(() => {}) });

    renderAt('/backlog');

    expect(screen.queryByRole('status')).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status', { name: 'Loading Hundo' })).toBeVisible();
    expect(screen.queryByText(/waking up/)).toBeNull();
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByText(/waking up/)).toBeInTheDocument();
  });
});

describe('signing out while the server is down', () => {
  it('says that you are still signed in', async () => {
    const user = userEvent.setup();
    stubServer({ me: answer(200, { user: PLAYER }), logout: offline() });
    renderAt('/backlog');

    await user.click(await screen.findByRole('button', { name: 'Sign out' }));

    expect(
      await screen.findByText(/^You’re still signed in/),
    ).toBeInTheDocument();
    expect(screen.getByText('Backlog page')).toBeInTheDocument();
  });
});
