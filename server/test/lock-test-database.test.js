const { Client } = require('pg');
const {
  lockTestDatabase,
  DEFAULT_LOCK_KEY,
  WAITING_MESSAGE,
} = require('../src/test/lock-test-database');
const { resolveDatabaseUrl } = require('../src/test/resolve-database-url');

const databaseUrl = resolveDatabaseUrl(process.env);
const TEST_LOCK_KEY = 664201;
const UNREACHABLE_URL =
  'postgresql://postgres:password@127.0.0.1:1/hundo_test';

let probeClient;
let holderClient;
let releaseLock;

async function connectClient() {
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  return client;
}

async function tryLock(client, key) {
  const result = await client.query(
    'SELECT pg_try_advisory_lock($1) AS locked',
    [key],
  );
  return result.rows[0].locked;
}

async function startHolder(key) {
  holderClient = await connectClient();
  expect(await tryLock(holderClient, key)).toBe(true);
}

async function stopHolder() {
  if (holderClient) {
    await holderClient.end();
    holderClient = undefined;
  }
}

function settleState(promise) {
  const state = { settled: false };
  promise.then(
    () => {
      state.settled = true;
    },
    () => {
      state.settled = true;
    },
  );
  return state;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function countLockSessions(key) {
  const result = await probeClient.query(
    `SELECT count(*)::int AS count FROM pg_stat_activity
     WHERE application_name = $1 AND datname = current_database()`,
    [`hundo-test-lock-${key}`],
  );
  return result.rows[0].count;
}

async function waitForSessionCount(key, expected) {
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if ((await countLockSessions(key)) === expected) {
      return expected;
    }
    await sleep(100);
  }
  return countLockSessions(key);
}

beforeAll(async () => {
  probeClient = await connectClient();
});

afterAll(async () => {
  await probeClient.end();
});

afterEach(async () => {
  vi.restoreAllMocks();
  if (releaseLock) {
    await releaseLock();
    releaseLock = undefined;
  }
  await stopHolder();
});

describe('lockTestDatabase', () => {
  it('holds the run lock while the suite runs', async () => {
    expect(await tryLock(probeClient, DEFAULT_LOCK_KEY)).toBe(false);
  });

  it('takes a free lock and keeps it for the caller', async () => {
    releaseLock = await lockTestDatabase(databaseUrl, {
      lockKey: TEST_LOCK_KEY,
    });

    expect(await tryLock(probeClient, TEST_LOCK_KEY)).toBe(false);
  });

  it('prints no waiting message when the lock is free', async () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    releaseLock = await lockTestDatabase(databaseUrl, {
      lockKey: TEST_LOCK_KEY,
    });

    expect(logSpy).not.toHaveBeenCalledWith(WAITING_MESSAGE);
  });

  it(
    'prints the waiting message while another run holds the lock',
    async () => {
      const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      await startHolder(TEST_LOCK_KEY);

      const pending = lockTestDatabase(databaseUrl, { lockKey: TEST_LOCK_KEY });
      await sleep(300);
      await stopHolder();
      releaseLock = await pending;

      expect(WAITING_MESSAGE).toBe(
        'Another test run is using this database: waiting for it.',
      );
      expect(logSpy).toHaveBeenCalledWith(WAITING_MESSAGE);
    },
  );

  it('stays pending while another run holds the lock', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await startHolder(TEST_LOCK_KEY);

    const pending = lockTestDatabase(databaseUrl, { lockKey: TEST_LOCK_KEY });
    const state = settleState(pending);
    await sleep(500);

    expect(state.settled).toBe(false);

    await stopHolder();
    releaseLock = await pending;
  });

  it('resolves with the lock once the other run releases it', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await startHolder(TEST_LOCK_KEY);

    const pending = lockTestDatabase(databaseUrl, { lockKey: TEST_LOCK_KEY });
    await sleep(300);
    await stopHolder();
    releaseLock = await pending;

    expect(await tryLock(probeClient, TEST_LOCK_KEY)).toBe(false);
  });

  it(
    'refuses after the longest wait while another run holds the lock',
    async () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});
      await startHolder(TEST_LOCK_KEY);

      await expect(
        lockTestDatabase(databaseUrl, {
          lockKey: TEST_LOCK_KEY,
          waitMilliseconds: 1000,
        }),
      ).rejects.toThrow(
        'Another test run is still using this database after 1 seconds. ' +
          'Stop it, then run the tests again.',
      );
    },
  );

  it('leaves no connection of its own after a timeout refusal', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    await startHolder(TEST_LOCK_KEY);

    await expect(
      lockTestDatabase(databaseUrl, {
        lockKey: TEST_LOCK_KEY,
        waitMilliseconds: 500,
      }),
    ).rejects.toThrow('still using this database');

    expect(await waitForSessionCount(TEST_LOCK_KEY, 0)).toBe(0);
  });

  it('passes on the connection error for an unreachable database', async () => {
    await expect(
      lockTestDatabase(UNREACHABLE_URL, { lockKey: TEST_LOCK_KEY }),
    ).rejects.toThrow(/ECONNREFUSED/);
  });

  it('refuses a non-test database before opening any connection', async () => {
    await expect(
      lockTestDatabase('postgresql://postgres:password@127.0.0.1:1/hundo', {
        lockKey: TEST_LOCK_KEY,
      }),
    ).rejects.toThrow('does not mark it as a test database');
  });

  it('frees the lock when the caller calls the release function', async () => {
    const release = await lockTestDatabase(databaseUrl, {
      lockKey: TEST_LOCK_KEY,
    });

    await release();

    expect(await tryLock(probeClient, TEST_LOCK_KEY)).toBe(true);
    await probeClient.query('SELECT pg_advisory_unlock($1)', [TEST_LOCK_KEY]);
  });
});
