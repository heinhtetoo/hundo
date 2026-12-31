const request = require('supertest');
const { testServer } = require('../src/test/test-server');

const TEST_USER = { email: 'timeout@example.com', password: 'password123' };

function timeoutError() {
  return new DOMException(
    'The operation was aborted due to timeout',
    'TimeoutError',
  );
}

function abortError() {
  return new DOMException('The operation was aborted', 'AbortError');
}

function mockFetchOk(body) {
  fetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => body,
  });
}

describe('RAWG request timeouts', () => {
  let agent;

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn());
    agent = request.agent(testServer);
    const regRes = await agent.post('/api/v1/auth/register').send(TEST_USER);
    await agent
      .post('/api/v1/auth/verify-email')
      .send({ token: regRes.body._verifyToken });
    await agent.post('/api/v1/auth/login').send(TEST_USER);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it(
    'returns 502 on GET /api/v1/games/search ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/search?q=x');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/:rawgId ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/3498');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/:rawgId/screenshots ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/3498/screenshots');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/browse ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/browse');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/discover with an empty cache ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/discover');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/genres with no cached genres ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/genres');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/platforms with no cached platforms ' +
      'when fetch rejects with TimeoutError',
    async () => {
      fetch.mockRejectedValue(timeoutError());

      const res = await agent.get('/api/v1/games/platforms');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/search ' +
      'when fetch rejects with AbortError',
    async () => {
      fetch.mockRejectedValue(abortError());

      const res = await agent.get('/api/v1/games/search?q=x');

      expect(res.status).toBe(502);
    },
  );

  it(
    'returns 502 on GET /api/v1/games/search ' +
      'when response.json() rejects with TimeoutError',
    async () => {
      fetch.mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw timeoutError();
        },
      });

      const res = await agent.get('/api/v1/games/search?q=x');

      expect(res.status).toBe(502);
    },
  );

  it(
    'passes fetch a second argument whose signal is an AbortSignal',
    async () => {
      mockFetchOk({ results: [] });

      const res = await agent.get('/api/v1/games/search?q=x');

      expect(res.status).toBe(200);
      expect(fetch).toHaveBeenCalledTimes(1);
      const [, options] = fetch.mock.calls[0];
      expect(options?.signal).toBeInstanceOf(AbortSignal);
    },
  );

  it('creates its request signal with AbortSignal.timeout(8000)', async () => {
    const timeoutSpy = vi.spyOn(AbortSignal, 'timeout');
    mockFetchOk({ results: [] });

    const res = await agent.get('/api/v1/games/search?q=x');

    expect(res.status).toBe(200);
    expect(timeoutSpy).toHaveBeenCalledTimes(1);
    expect(timeoutSpy).toHaveBeenCalledWith(8000);
    expect(fetch.mock.calls[0][1]?.signal).toBe(
      timeoutSpy.mock.results[0].value,
    );
  });

  it(
    'returns 404 on GET /api/v1/games/:rawgId/screenshots ' +
      'when RAWG replies with status 404',
    async () => {
      fetch.mockResolvedValue({
        ok: false,
        status: 404,
        json: async () => ({ detail: 'Not found.' }),
      });

      const res = await agent.get('/api/v1/games/3498/screenshots');

      expect(res.status).toBe(404);
    },
  );

  it(
    'returns 500 on GET /api/v1/games/search ' +
      'when fetch rejects with a TypeError',
    async () => {
      fetch.mockRejectedValue(new TypeError('fetch failed'));

      const res = await agent.get('/api/v1/games/search?q=x');

      expect(res.status).toBe(500);
    },
  );
});
