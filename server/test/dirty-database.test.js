const { pool } = require('../src/db');

describe('a database left dirty by an interrupted run', async () => {
  await pool.query(
    `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     ON CONFLICT (email) DO NOTHING`,
    ['leftover-user@example.com', 'hash'],
  );

  it('is empty before the first test', async () => {
    const result = await pool.query('SELECT count(*)::int AS count FROM users');
    expect(result.rows[0].count).toBe(0);
  });
});
