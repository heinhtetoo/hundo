const { assertTestDatabase } = require('./assert-test-database');
const { ensureTestDatabase } = require('./ensure-test-database');
const { lockTestDatabase } = require('./lock-test-database');
const { migrateTestDatabase } = require('./migrate-test-database');
const { resolveDatabaseUrl } = require('./resolve-database-url');

// Vitest requires a bare exported function here: both `module.exports = {...}`
// and `exports.setup = fn` would set `default` to an object and be rejected.
// The arrow also stops Vitest's `setup(this)` reaching migrateTestDatabase,
// and discards runner()'s array, which is not a valid teardown value.
// The returned function is Vitest's teardown: it frees the run's lock.
module.exports = async () => {
  const databaseUrl = resolveDatabaseUrl(process.env);

  assertTestDatabase(databaseUrl);
  await ensureTestDatabase(databaseUrl);
  const releaseLock = await lockTestDatabase(databaseUrl);

  try {
    await migrateTestDatabase(databaseUrl);
  } catch (error) {
    await releaseLock().catch(() => {});
    throw error;
  }

  return releaseLock;
};
