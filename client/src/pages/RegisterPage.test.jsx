import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  SERVER_DOWN,
  refuse,
  renderAuthPage,
  stubServer,
} from '../test/renderAuthPage.jsx';

async function createAccount(user, password = 'long-password') {
  await user.type(await screen.findByLabelText('Email'), 'new@example.com');
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterPage', () => {
  afterEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    toast.remove();
    vi.unstubAllGlobals();
  });

  it('asks for eight characters before sending anything', async () => {
    const user = userEvent.setup();
    stubServer();
    renderAuthPage('/register');

    await createAccount(user, 'short');

    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Use at least 8 characters.',
    );
  });

  it('puts a taken email under its field, with a way to sign in', async () => {
    const user = userEvent.setup();
    stubServer({ register: refuse(409, 'EMAIL_TAKEN') });
    renderAuthPage('/register');

    await createAccount(user);

    expect(
      await screen.findByText(/There’s already an account/),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInvalid();
    expect(screen.getAllByRole('link', { name: 'Sign in' })).toHaveLength(2);
  });

  it('leads to the inbox, and moves there for screen readers', async () => {
    const user = userEvent.setup();
    stubServer({ register: [201, {}] });
    renderAuthPage('/register');

    await createAccount(user);

    expect(
      await screen.findByRole('heading', { name: 'Check your inbox' }),
    ).toHaveFocus();
    expect(screen.getByText('new@example.com')).toBeInTheDocument();
    expect(screen.queryByText('Demo mode:')).not.toBeInTheDocument();
  });

  it('hands out the link in demo mode', async () => {
    const user = userEvent.setup();
    stubServer({ register: [201, { _verifyToken: 'abc' }] });
    renderAuthPage('/register');

    await createAccount(user);

    expect(
      await screen.findByRole('link', { name: 'Verify here' }),
    ).toHaveAttribute('href', '/verify-email?token=abc');
  });

  it('says so when sending again fails', async () => {
    const user = userEvent.setup();
    stubServer({ register: [201, {}], 'resend-verification': SERVER_DOWN });
    renderAuthPage('/register');
    await createAccount(user);

    await user.click(
      await screen.findByRole('button', { name: 'send it again' }),
    );

    expect(
      await screen.findByText(/^Hundo isn’t answering/),
    ).toBeInTheDocument();
  });
});
