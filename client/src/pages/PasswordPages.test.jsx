import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  OFFLINE,
  SERVER_DOWN,
  refuse,
  renderAuthPage,
  stubServer,
} from '../test/renderAuthPage.jsx';

async function askForLink(answer) {
  const user = userEvent.setup();
  stubServer({ 'forgot-password': answer });
  renderAuthPage('/forgot-password');
  await user.type(screen.getByLabelText('Email'), 'player@example.com');
  await user.click(screen.getByRole('button', { name: 'Send link' }));
}

async function setPassword(answer, password, again = password) {
  const user = userEvent.setup();
  stubServer({ 'reset-password': answer });
  renderAuthPage('/reset-password?token=abc');
  await user.type(screen.getByLabelText('New password'), password);
  await user.type(screen.getByLabelText('Type it again'), again);
  await user.click(screen.getByRole('button', { name: 'Set password' }));
}

afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllGlobals();
});

describe('ForgotPasswordPage', () => {
  it('leads to the inbox without saying whether the account exists', async () => {
    await askForLink([200, {}]);

    expect(
      await screen.findByRole('heading', { name: 'Check your inbox' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/If there’s an account for/)).toBeInTheDocument();
  });

  it.each([[OFFLINE], [SERVER_DOWN], [refuse(429, 'RATE_LIMIT_EXCEEDED')]])(
    'doesn’t claim a link was sent after %j',
    async (answer) => {
      await askForLink(answer);

      expect(await screen.findByRole('alert')).toBeInTheDocument();
      expect(
        screen.queryByRole('heading', { name: 'Check your inbox' }),
      ).not.toBeInTheDocument();
    },
  );
});

describe('ResetPasswordPage', () => {
  it('explains a short password and two that differ', async () => {
    await setPassword([200, {}], 'short', 'other');

    expect(
      await screen.findByLabelText('New password'),
    ).toHaveAccessibleDescription('Use at least 8 characters.');
  });

  it('wants the same password twice', async () => {
    await setPassword([200, {}], 'long-password', 'long-passwort');

    expect(
      await screen.findByLabelText('Type it again'),
    ).toHaveAccessibleDescription('These two aren’t the same.');
  });

  it('confirms the new password', async () => {
    await setPassword([200, {}], 'long-password');

    expect(
      await screen.findByRole('heading', { name: 'Your new password is set.' }),
    ).toBeInTheDocument();
  });

  it('offers a new link when this one has expired', async () => {
    await setPassword(refuse(400, 'INVALID_TOKEN'), 'long-password');

    expect(
      await screen.findByRole('link', { name: 'Get a new link' }),
    ).toHaveAttribute('href', '/forgot-password');
  });

  it('keeps what you typed when the server is down', async () => {
    await setPassword(SERVER_DOWN, 'long-password');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /^Hundo isn’t answering/,
    );
    expect(screen.getByLabelText('New password')).toHaveValue('long-password');
  });
});
