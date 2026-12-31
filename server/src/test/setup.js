const { pool } = require('../db');
const { assertTestDatabase } = require('./assert-test-database');
const { startTestServer, stopTestServer } = require('./test-server');

assertTestDatabase(process.env.DATABASE_URL);

async function truncateAllTables() {
  await pool.query(
    'TRUNCATE TABLE backlog_entries, games, users, auth_tokens, ' +
      'game_collections RESTART IDENTITY CASCADE',
  );
}

beforeAll(truncateAllTables);

beforeAll(startTestServer);

afterEach(truncateAllTables);

afterAll(async () => {
  await stopTestServer();
  await pool.end();
});
