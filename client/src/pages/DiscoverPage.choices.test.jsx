import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ERROR_502,
  makeClient,
  renderDiscover,
  stubDiscoverFetch,
} from '../test/discoverPage.jsx';

describe('DiscoverPage choices and games', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    toast.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('asks for names from A to Z in that order', async () => {
    const user = userEvent.setup();
    stubDiscoverFetch();
    renderDiscover();

    await user.selectOptions(await screen.findByLabelText('Order'), 'A to Z');

    await waitFor(() => {
      const urls = fetch.mock.calls.map(([url]) => String(url));
      expect(urls.some((url) => url.includes('sort=name&order=asc'))).toBe(
        true,
      );
    });
  });

  it('restores what you asked for from the address', async () => {
    stubDiscoverFetch();

    renderDiscover(makeClient(), '/discover?genre=action&platform=4&order=oldest');

    await waitFor(() =>
      expect(screen.getByLabelText('Genre')).toHaveDisplayValue('Action'),
    );
    expect(screen.getByLabelText('Platform')).toHaveDisplayValue('PC');
    expect(screen.getByLabelText('Order')).toHaveDisplayValue('oldest first');
  });

  it('shows your status on games you have, not an add button', async () => {
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: [
        200,
        { entries: [{ id: 9, rawg_id: 1, status: 'completed' }] },
      ],
    });

    renderDiscover();

    expect(await screen.findByText('Completed')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Add Wren/ }),
    ).not.toBeInTheDocument();
  });

  it('offers no add button while your games are unknown', async () => {
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: ERROR_502,
    });

    renderDiscover();

    expect(await screen.findByText('Wren')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Add/ }),
    ).not.toBeInTheDocument();
  });

  it('adds a game with one click and takes it back with Undo', async () => {
    const user = userEvent.setup();
    const deleted = [];
    let entries = [];
    stubDiscoverFetch({
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
      backlog: (url, options) => {
        if (options?.method === 'POST') {
          entries = [{ id: 9, rawg_id: 1, status: 'backlog' }];
          return [201, { entry: entries[0] }];
        }
        if (options?.method === 'DELETE') {
          deleted.push(url);
          entries = [];
          return [200, {}];
        }
        return [200, { entries }];
      },
    });
    renderDiscover();

    await user.click(
      await screen.findByRole('button', { name: 'Add Wren to your backlog' }),
    );
    expect(await screen.findByText('Backlog')).toBeInTheDocument();
    await user.click(await screen.findByRole('button', { name: 'Undo' }));

    expect(
      await screen.findByRole('button', { name: 'Add Wren to your backlog' }),
    ).toBeInTheDocument();
    expect(deleted).toEqual([expect.stringMatching(/\/backlog\/9$/)]);
  });

  it('keeps the rest of the page when the charts fail', async () => {
    stubDiscoverFetch({
      charts: ERROR_502,
      browse: [200, { results: [{ id: 1, name: 'Wren' }], hasNext: false }],
    });

    renderDiscover();

    expect(
      await screen.findByText("The charts didn’t load."),
    ).toBeInTheDocument();
    expect(await screen.findByText('Wren')).toBeInTheDocument();
  });
});
