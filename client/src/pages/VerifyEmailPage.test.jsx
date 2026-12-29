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

async function openAndVerify(answer) {
  const user = userEvent.setup();
  stubServer({ 'verify-email': answer });
  renderAuthPage('/verify-email?token=abc');
  await user.click(
    await screen.findByRole('button', { name: 'Verify my email' }),
  );
  return user;
}

describe('VerifyEmailPage', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });

  it('waits for a press, so mail programs can’t use up the link', async () => {
    stubServer();

    renderAuthPage('/verify-email?token=abc');

    await screen.findByRole('button', { name: 'Verify my email' });
    expect(
      fetch.mock.calls.some(([url]) => String(url).includes('verify-email')),
    ).toBe(false);
  });

  it.each([
    [[200, {}], 'You’re all set.'],
    [refuse(400, 'INVALID_TOKEN'), 'This link doesn’t work any more'],
    [refuse(429, 'RATE_LIMIT_EXCEEDED'), 'Too many tries'],
    [SERVER_DOWN, 'Hundo isn’t answering'],
    [OFFLINE, 'Hundo isn’t answering'],
  ])('answers %j truthfully', async (answer, heading) => {
    await openAndVerify(answer);

    expect(
      await screen.findByRole('heading', { name: heading }),
    ).toBeInTheDocument();
  });

  it('can try again after an outage', async () => {
    const user = await openAndVerify(OFFLINE);
    stubServer({ 'verify-email': [200, {}] });

    await user.click(await screen.findByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { name: 'You’re all set.' }),
    ).toBeInTheDocument();
  });

  it('explains a link without its token', () => {
    stubServer();

    renderAuthPage('/verify-email');

    expect(
      screen.getByRole('heading', { name: 'Part of the link is missing' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Send a new link' }),
    ).toBeInTheDocument();
  });
});
