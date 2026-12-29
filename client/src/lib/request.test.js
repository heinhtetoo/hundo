import { afterEach, describe, expect, it, vi } from 'vitest';
import { read, whoIsSilent } from './request.js';

const CATALOGUE = 'The game catalogue isn’t answering.';
const HUNDO = 'Hundo isn’t answering.';

async function readWith(path, answer) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => answer),
  );
  return read(path).catch(whoIsSilent);
}

function reply(status, json) {
  return { ok: false, status, json };
}

describe('whoIsSilent', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ['game data, and the server says so', '/api/v1/games/1', 502, CATALOGUE],
    ['game data, for another reason', '/api/v1/games/1', 500, CATALOGUE],
    ['your own entries', '/api/v1/backlog', 500, HUNDO],
  ])('names who failed: %s', async (_, path, status, expected) => {
    const json = async () => ({ error: { message: 'x', code: null } });

    expect(await readWith(path, reply(status, json))).toBe(expected);
  });

  it('names Hundo when something in front of the server answers', async () => {
    const json = async () => JSON.parse('<h1>Bad gateway</h1>');

    expect(await readWith('/api/v1/games/1', reply(502, json))).toBe(HUNDO);
  });

  it('names Hundo when there is no answer at all', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch');
      }),
    );

    expect(await read('/api/v1/games/1').catch(whoIsSilent)).toBe(HUNDO);
  });
});
