const { pool } = require('../db');
const { assertTestDatabase } = require('./assert-test-database');

assertTestDatabase(process.env.DATABASE_URL);

async function truncateAllTables() {
  await pool.query(
    'TRUNCATE TABLE backlog_entries, games, users, auth_tokens, ' +
      'game_collections RESTART IDENTITY CASCADE',
  );
}

beforeAll(truncateAllTables);

afterEach(truncateAllTables);

afterAll(async () => {
  await pool.end();
});
