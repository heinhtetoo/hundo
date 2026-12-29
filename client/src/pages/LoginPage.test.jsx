import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepDraft } from '../lib/entryDraft.js';
import {
  OFFLINE,
  SERVER_DOWN,
  refuse,
  renderAuthPage,
  stubServer,
} from '../test/renderAuthPage.jsx';

const PLAYER = [200, { user: { id: 1, email: 'player@example.com' } }];
const NOT_ANSWERING = /^Hundo isn’t answering/;

async function signIn(user) {
  await user.type(await screen.findByLabelText('Email'), 'player@example.com');
  await user.type(screen.getByLabelText('Password'), 'a-password');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('LoginPage', () => {
  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    toast.remove();
    vi.unstubAllGlobals();
  });

  it('ties each error to its field', async () => {
    const user = userEvent.setup();
    stubServer();
    renderAuthPage('/login');

    await user.click(await screen.findByRole('button', { name: 'Sign in' }));

    expect(await screen.findByLabelText('Email')).toHaveAccessibleDescription(
      'That doesn’t look like an email address.',
    );
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Enter your password.',
    );
  });

  it.each([
    [refuse(401, 'INVALID_CREDENTIALS'), 'That email and password don’t match.'],
    [refuse(429, 'RATE_LIMIT_EXCEEDED'), /^Too many tries/],
    [SERVER_DOWN, NOT_ANSWERING],
    [[502, null], NOT_ANSWERING],
    [OFFLINE, NOT_ANSWERING],
  ])('says in plain words why %j failed', async (login, message) => {
    const user = userEvent.setup();
    stubServer({ login });
    renderAuthPage('/login');

    await signIn(user);

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('leads to the page that asked for the sign-in', async () => {
    const user = userEvent.setup();
    stubServer({ login: PLAYER });
    renderAuthPage('/games/10?from=mail');

    await signIn(user);

    expect(
      await screen.findByText('Inside: /games/10?from=mail'),
    ).toBeInTheDocument();
  });

  it('leads to the backlog otherwise', async () => {
    const user = userEvent.setup();
    stubServer({ login: PLAYER });
    renderAuthPage('/login');

    await signIn(user);

    expect(await screen.findByText('Inside: /backlog')).toBeInTheDocument();
  });

  it('is skipped by people who are signed in', async () => {
    stubServer({ me: PLAYER });

    renderAuthPage('/login');

    expect(await screen.findByText('Inside: /backlog')).toBeInTheDocument();
  });

  it('offers a way to verify in demo mode', async () => {
    const user = userEvent.setup();
    stubServer({
      login: refuse(403, 'EMAIL_NOT_VERIFIED'),
      'resend-verification': [200, { _verifyToken: 'abc' }],
    });
    renderAuthPage('/login');
    await signIn(user);

    await user.click(
      await screen.findByRole('button', { name: 'get a new one' }),
    );

    expect(
      await screen.findByRole('link', { name: 'Verify here' }),
    ).toHaveAttribute('href', '/verify-email?token=abc');
  });

  it('doesn’t claim an email was sent when it wasn’t', async () => {
    const user = userEvent.setup();
    stubServer({
      login: refuse(403, 'EMAIL_NOT_VERIFIED'),
      'resend-verification': SERVER_DOWN,
    });
    renderAuthPage('/login');
    await signIn(user);

    await user.click(
      await screen.findByRole('button', { name: 'get a new one' }),
    );

    expect(await screen.findByText(NOT_ANSWERING)).toBeInTheDocument();
    expect(screen.queryByText(/on its way/)).not.toBeInTheDocument();
  });

  it('shows and hides the password', async () => {
    const user = userEvent.setup();
    stubServer();
    renderAuthPage('/login');
    const field = await screen.findByLabelText('Password');

    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(field).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Hide password' }));

    expect(field).toHaveAttribute('type', 'password');
  });

  it('takes the email along to the next page', async () => {
    const user = userEvent.setup();
    stubServer();
    renderAuthPage('/login');
    await user.type(
      await screen.findByLabelText('Email'),
      'player@example.com',
    );

    await user.click(screen.getByRole('link', { name: 'Forgot password?' }));

    expect(await screen.findByLabelText('Email')).toHaveValue(
      'player@example.com',
    );
  });

  it('says why you are here when your session has ended', async () => {
    localStorage.setItem('hundo:was-signed-in', 'yes');
    stubServer();

    renderAuthPage('/games/10');

    expect(
      await screen.findByText('Your session has ended.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Sign in to carry on where you were.',
    );
  });

  it('promises what you were writing only when it was kept', async () => {
    localStorage.setItem('hundo:was-signed-in', 'yes');
    keepDraft({ userId: 1, gameId: 10, values: {} });
    stubServer();

    renderAuthPage('/games/10');

    expect(await screen.findByRole('status')).toHaveTextContent(
      'what you were writing will be waiting',
    );
  });

  it('says nothing about sessions to a new visitor', async () => {
    stubServer();

    renderAuthPage('/games/10');

    await screen.findByLabelText('Email');
    expect(screen.queryByText('Your session has ended.')).toBeNull();
  });
});
