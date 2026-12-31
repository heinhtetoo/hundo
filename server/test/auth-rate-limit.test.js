const request = require('supertest');
const { testServer } = require('../src/test/test-server');

const LOGIN_URL = '/api/v1/auth/login';
const REGISTER_URL = '/api/v1/auth/register';
const LIMIT = 10;

function postInvalidLogin(headers) {
  return request(testServer).post(LOGIN_URL).set(headers).send({});
}

async function sendInvalidLogins(count, headers) {
  for (let index = 0; index < count; index += 1) {
    await postInvalidLogin(headers);
  }
}

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'production');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('auth rate limiter keyed on the forwarded address', () => {
  it('returns 429 on the 11th request from one visitor in the window',
    async () => {
      const headers = { 'X-Forwarded-For': '203.0.113.1' };
      await sendInvalidLogins(LIMIT, headers);

      const res = await postInvalidLogin(headers);

      expect(res.status).toBe(429);
    });

  it('answers the 11th request with error code RATE_LIMIT_EXCEEDED',
    async () => {
      const headers = { 'X-Forwarded-For': '203.0.113.2' };
      await sendInvalidLogins(LIMIT, headers);

      const res = await postInvalidLogin(headers);

      expect(res.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
    });

  it('still lets the 10th request from one visitor through', async () => {
    const headers = { 'X-Forwarded-For': '203.0.113.3' };
    await sendInvalidLogins(LIMIT - 1, headers);

    const res = await postInvalidLogin(headers);

    expect(res.status).toBe(400);
  });

  it('gives a second forwarded address its own bucket', async () => {
    await sendInvalidLogins(LIMIT, { 'X-Forwarded-For': '203.0.113.4' });

    const res = await postInvalidLogin({ 'X-Forwarded-For': '203.0.113.5' });

    expect(res.status).toBe(400);
  });

  it('trusts only the closest hop of X-Forwarded-For', async () => {
    await sendInvalidLogins(LIMIT, { 'X-Forwarded-For': '203.0.113.6' });

    const res = await postInvalidLogin({
      'X-Forwarded-For': '198.51.100.6, 203.0.113.6',
    });

    expect(res.status).toBe(429);
  });

  it('keeps a separate bucket for /register after /login is exhausted',
    async () => {
      const headers = { 'X-Forwarded-For': '203.0.113.7' };
      await sendInvalidLogins(LIMIT, headers);

      const res = await request(testServer)
        .post(REGISTER_URL).set(headers).send({});

      expect(res.status).toBe(400);
    });
});

describe('auth rate limiter keyed on the verified visitor address', () => {
  const ORIGIN_SECRET = 'test-origin-secret-0123456789';
  const WRONG_SECRET = 'test-origin-secret-9876543210';

  function viaVercel(forwardedFor, realIp) {
    return {
      'X-Forwarded-For': forwardedFor,
      'x-origin-secret': ORIGIN_SECRET,
      'x-real-ip': realIp,
    };
  }

  async function sendForgedLogins(forwardedFor, extraHeaders) {
    for (let index = 0; index < LIMIT; index += 1) {
      await postInvalidLogin({
        'X-Forwarded-For': forwardedFor,
        'x-real-ip': `198.51.100.${100 + index}`,
        ...extraHeaders,
      });
    }
    return postInvalidLogin({
      'X-Forwarded-For': forwardedFor,
      'x-real-ip': '198.51.100.200',
      ...extraHeaders,
    });
  }

  beforeEach(() => {
    vi.stubEnv('ORIGIN_SECRET', ORIGIN_SECRET);
  });

  it('gives a second real visitor behind the same proxy its own bucket',
    async () => {
      await sendInvalidLogins(LIMIT, viaVercel('203.0.113.20', '198.51.100.1'));

      const res = await postInvalidLogin(
        viaVercel('203.0.113.20', '198.51.100.2'),
      );

      expect(res.status).toBe(400);
    });

  it('keeps one real visitor in one bucket across proxy addresses',
    async () => {
      await sendInvalidLogins(LIMIT, viaVercel('203.0.113.21', '198.51.100.3'));

      const res = await postInvalidLogin(
        viaVercel('203.0.113.22', '198.51.100.3'),
      );

      expect(res.status).toBe(429);
    });

  it('ignores x-real-ip when the secret is wrong but the same length',
    async () => {
      const res = await sendForgedLogins('203.0.113.23', {
        'x-origin-secret': WRONG_SECRET,
      });

      expect(res.status).toBe(429);
    });

  it('ignores x-real-ip when no x-origin-secret header is sent', async () => {
    const res = await sendForgedLogins('203.0.113.24', {});

    expect(res.status).toBe(429);
  });

  it('ignores x-real-ip when ORIGIN_SECRET is unset', async () => {
    vi.stubEnv('ORIGIN_SECRET', undefined);

    const res = await sendForgedLogins('203.0.113.25', {});

    expect(res.status).toBe(429);
  });

  it('ignores x-real-ip when ORIGIN_SECRET is the empty string', async () => {
    vi.stubEnv('ORIGIN_SECRET', '');

    const res = await sendForgedLogins('203.0.113.26', {});

    expect(res.status).toBe(429);
  });

  it('answers 400, not 500, to a secret of a different length', async () => {
    const res = await postInvalidLogin({
      'X-Forwarded-For': '203.0.113.27',
      'x-origin-secret': 'short',
      'x-real-ip': '198.51.100.4',
    });

    expect(res.status).toBe(400);
  });

  it('falls back to the forwarded address when x-real-ip is not an IP',
    async () => {
      await sendInvalidLogins(LIMIT, { 'X-Forwarded-For': '203.0.113.28' });

      const res = await postInvalidLogin(
        viaVercel('203.0.113.28', 'not-an-ip'),
      );

      expect(res.status).toBe(429);
    });

  it('groups IPv6 real visitors in the same /56 into one bucket', async () => {
    await sendInvalidLogins(
      LIMIT,
      viaVercel('203.0.113.29', '2001:db8:0:1::1'),
    );

    const res = await postInvalidLogin(
      viaVercel('203.0.113.29', '2001:db8:0:2::1'),
    );

    expect(res.status).toBe(429);
  });
});
