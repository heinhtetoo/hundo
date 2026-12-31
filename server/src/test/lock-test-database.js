const { Client } = require('pg');
const { assertTestDatabase } = require('./assert-test-database');

const DEFAULT_LOCK_KEY = 6600066;
const DEFAULT_WAIT_MILLISECONDS = 300000;
const LOCK_NOT_AVAILABLE = '55P03';
const WAITING_MESSAGE =
  'Another test run is using this database: waiting for it.';

function refusalMessage(waitMilliseconds) {
  return (
    'Another test run is still using this database after ' +
    `${waitMilliseconds / 1000} seconds. Stop it, then run the tests again.`
  );
}

async function acquireLock(client, lockKey) {
  const attempt = await client.query(
    'SELECT pg_try_advisory_lock($1) AS locked',
    [lockKey],
  );
  if (attempt.rows[0].locked) {
    return;
  }

  console.log(WAITING_MESSAGE);
  await client.query('SELECT pg_advisory_lock($1)', [lockKey]);
}

async function lockTestDatabase(databaseUrl, options = {}) {
  const lockKey = options.lockKey ?? DEFAULT_LOCK_KEY;
  const waitMilliseconds =
    options.waitMilliseconds ?? DEFAULT_WAIT_MILLISECONDS;

  assertTestDatabase(databaseUrl);

  const client = new Client({
    connectionString: databaseUrl,
    application_name: `hundo-test-lock-${lockKey}`,
  });

  try {
    await client.connect();
    await client.query(`SET lock_timeout = ${Number(waitMilliseconds)}`);
    await acquireLock(client, lockKey);
  } catch (error) {
    await client.end().catch(() => {});
    if (error.code === LOCK_NOT_AVAILABLE) {
      throw new Error(refusalMessage(waitMilliseconds));
    }
    throw error;
  }

  return () => client.end();
}

module.exports = {
  lockTestDatabase,
  DEFAULT_LOCK_KEY,
  WAITING_MESSAGE,
};
