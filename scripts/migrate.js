const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/postgres',
});

async function ensureMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id TEXT PRIMARY KEY,
      run_at TIMESTAMP WITH TIME ZONE DEFAULT now()
    )
  `);
}

async function appliedMigrations() {
  const res = await pool.query('SELECT id FROM schema_migrations');
  return new Set(res.rows.map((r) => r.id));
}

async function run() {
  try {
    await ensureMigrationsTable();
    const applied = await appliedMigrations();

    const files = fs.readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith('.sql'));
    files.sort();

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`skipping applied migration ${file}`);
        continue;
      }
      const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
      console.log(`applying migration ${file}...`);
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations(id) VALUES($1)', [file]);
        await client.query('COMMIT');
        console.log(`applied ${file}`);
      } catch (err) {
        await client.query('ROLLBACK');
        console.error(`failed to apply ${file}`, err.message || err);
        process.exit(1);
      } finally {
        client.release();
      }
    }
    console.log('migrations complete');
    process.exit(0);
  } catch (err) {
    console.error('migration runner failed', err);
    process.exit(1);
  }
}

run();
