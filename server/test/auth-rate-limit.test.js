const request = require('supertest');
const { app } = require('../src/app');

const LOGIN_URL = '/api/v1/auth/login';
const REGISTER_URL = '/api/v1/auth/register';
const LIMIT = 10;

function postInvalidLogin(headers) {
  return request(app).post(LOGIN_URL).set(headers).send({});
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

      const res = await request(app).post(REGISTER_URL).set(headers).send({});

      expect(res.status).toBe(400);
    });
});
