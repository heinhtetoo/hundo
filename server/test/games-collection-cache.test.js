const request = require('supertest');
const { testServer } = require('../src/test/test-server');
const { pool } = require('../src/db');

const TEST_USER = { email: 'cache@example.com', password: 'password123' };

const CACHED_GENRES = [{ id: 4, name: 'Action', slug: 'action' }];
const NEW_GENRES = [{ id: 5, name: 'RPG', slug: 'role-playing-games-rpg' }];
const CACHED_PLATFORMS = [{ id: 4, name: 'PC', slug: 'pc' }];
const NEW_PLATFORMS = [{ id: 187, name: 'PlayStation 5', slug: 'playstation5' }];

function mockFetchOk(body) {
  fetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  });
}

function mockFetchError(status) {
  fetch.mockResolvedValue({
    ok: false,
    status,
    json: async () => ({ detail: 'error' }),
  });
}

async function seedRow(slug, title, payload, hoursAgo) {
  const refreshedAt = new Date(Date.now() - hoursAgo * 60 * 60 * 1000);
  const result = await pool.query(
    `INSERT INTO game_collections (slug, title, payload, refreshed_at)
     VALUES ($1, $2, $3, $4)
     RETURNING payload, refreshed_at`,
    [slug, title, JSON.stringify(payload), refreshedAt],
  );
  return result.rows[0];
}

async function readRow(slug) {
  const result = await pool.query(
    'SELECT payload, refreshed_at FROM game_collections WHERE slug = $1',
    [slug],
  );
  return result.rows[0] ?? null;
}

describe('Games collection cache (/genres and /platforms)', () => {
  let agent;

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn());
    agent = request.agent(testServer);
    const regRes = await agent.post('/api/v1/auth/register').send(TEST_USER);
    await agent.post('/api/v1/auth/verify-email').send({ token: regRes.body._verifyToken });
    await agent.post('/api/v1/auth/login').send(TEST_USER);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('does not call fetch when __genres__ row is fresh', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 0);
    mockFetchOk({ results: NEW_GENRES });

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(fetch).not.toHaveBeenCalled();
  });

  it('returns cached payload when __genres__ row is fresh', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 0);
    mockFetchOk({ results: NEW_GENRES });

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(res.body.genres).toEqual(CACHED_GENRES);
  });

  it('returns refreshed list when __genres__ row is stale and RAWG succeeds', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchOk({ results: NEW_GENRES });

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(res.body.genres).toEqual(NEW_GENRES);
  });

  it('updates stored payload in database when __genres__ row is stale and RAWG succeeds', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchOk({ results: NEW_GENRES });

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    const row = await readRow('__genres__');
    expect(row.payload).toEqual(NEW_GENRES);
  });

  it('returns refreshed list when __platforms__ row is stale and RAWG succeeds', async () => {
    await seedRow('__platforms__', 'Platforms', CACHED_PLATFORMS, 25);
    fetch.mockImplementation(async (url) => ({
      ok: true,
      status: 200,
      json: async () => ({
        results: url.includes('/platforms') ? NEW_PLATFORMS : NEW_GENRES,
      }),
    }));

    const res = await agent.get('/api/v1/games/platforms');

    expect(res.status).toBe(200);
    expect(res.body.platforms).toEqual(NEW_PLATFORMS);
  });

  it('returns 502 when no __genres__ row exists and RAWG returns 500', async () => {
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(502);
  });

  it('returns 502 when no __platforms__ row exists and RAWG returns 500', async () => {
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/platforms');

    expect(res.status).toBe(502);
  });

  it('returns 200 when __genres__ row is stale and RAWG returns 500', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
  });

  it('returns stale cached payload when __genres__ row is stale and RAWG returns 500', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(res.body.genres).toEqual(CACHED_GENRES);
  });

  it('returns 200 when __platforms__ row is stale and RAWG returns 500', async () => {
    await seedRow('__platforms__', 'Platforms', CACHED_PLATFORMS, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/platforms');

    expect(res.status).toBe(200);
  });

  it('returns stale cached payload when __platforms__ row is stale and RAWG returns 500', async () => {
    await seedRow('__platforms__', 'Platforms', CACHED_PLATFORMS, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/platforms');

    expect(res.status).toBe(200);
    expect(res.body.platforms).toEqual(CACHED_PLATFORMS);
  });

  it('leaves refreshed_at unchanged when __genres__ row is stale and RAWG returns 500', async () => {
    const seeded = await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    const after = await readRow('__genres__');
    expect(after.refreshed_at.getTime()).toBe(seeded.refreshed_at.getTime());
  });

  it('leaves stored payload unchanged when __genres__ row is stale and RAWG returns 500', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    const after = await readRow('__genres__');
    expect(after.payload).toEqual(CACHED_GENRES);
  });

  it('returns 200 when __genres__ row is stale and fetch rejects with a network TypeError', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    fetch.mockRejectedValue(new TypeError('fetch failed'));

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(res.body.genres).toEqual(CACHED_GENRES);
  });

  it('logs once via console.error when __genres__ row is stale and RAWG returns 500', async () => {
    await seedRow('__genres__', 'Genres', CACHED_GENRES, 25);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetchError(500);

    const res = await agent.get('/api/v1/games/genres');

    expect(res.status).toBe(200);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });
});
