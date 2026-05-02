import { query } from '../config/database.js';

// All migrations in order — NEVER edit existing ones, only add new ones
const migrations = [
  {
    version: 1,
    name: 'create_messages_table',
    sql: `
      CREATE TABLE IF NOT EXISTS messages (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        sender      VARCHAR(50)  NOT NULL,
        text        TEXT         NOT NULL,
        created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
      );

      -- Index for fetching recent messages efficiently
      CREATE INDEX IF NOT EXISTS idx_messages_created_at
        ON messages (created_at DESC);
    `,
  },
];

export async function runMigrations() {
  // Create migrations tracking table if it doesn't exist
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version     INTEGER PRIMARY KEY,
      name        VARCHAR(255) NOT NULL,
      executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  // Get already-executed migrations
  const { rows: executed } = await query(
    'SELECT version FROM schema_migrations ORDER BY version'
  );
  const executedVersions = new Set(executed.map((r) => r.version));

  // Run pending migrations
  for (const migration of migrations) {
    if (executedVersions.has(migration.version)) {
      console.log(`Migration ${migration.version} already applied, skipping`);
      continue;
    }

    console.log(`Running migration ${migration.version}: ${migration.name}`);
    await query(migration.sql);
    await query(
      'INSERT INTO schema_migrations (version, name) VALUES ($1, $2)',
      [migration.version, migration.name]
    );
    console.log(`Migration ${migration.version} complete`);
  }

  console.log('All migrations up to date');
}