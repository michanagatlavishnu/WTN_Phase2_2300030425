// One-time import into a new, empty PostgreSQL schema. Stop all application writers first.
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");
const { pool, schema } = require("../src/postgres");
const tables = [
  "users",
  "sessions",
  "firebase_accounts",
  "students",
  "companies",
  "drives",
  "applications",
  "interviews",
  "offers",
  "notifications",
  "events",
  "resumes",
  "password_resets",
  "account_access",
  "email_verifications",
  "mail_queue",
  "rate_limits",
];
const identityTables = [
  "users",
  "companies",
  "drives",
  "applications",
  "interviews",
  "offers",
  "notifications",
  "events",
  "mail_queue",
];
async function main() {
  if (
    !process.env.SQLITE_SOURCE ||
    (!process.env.DATABASE_URL && !process.env.PGDATABASE)
  )
    throw new Error("Set SQLITE_SOURCE and DATABASE_URL.");
  const source = path.resolve(process.env.SQLITE_SOURCE);
  if (!fs.existsSync(source)) throw new Error("SQLite source does not exist.");
  const sqlite = new DatabaseSync(source, { readOnly: true });
  const pg = await pool.connect();
  try {
    sqlite.exec("BEGIN");
    if (
      sqlite.prepare("PRAGMA integrity_check").get().integrity_check !== "ok" ||
      sqlite.prepare("PRAGMA foreign_key_check").get()
    )
      throw Error("SQLite integrity check failed");
    await pg.query("BEGIN");
    const exists = await pg.query(
      "SELECT 1 FROM pg_namespace WHERE nspname=$1",
      [schema],
    );
    if (exists.rowCount)
      throw new Error(
        "Destination schema already exists; choose a new empty schema.",
      );
    await pg.query(`CREATE SCHEMA "${schema}"`);
    await pg.query(`SET LOCAL search_path TO "${schema}"`);
    await pg.query(
      fs.readFileSync(
        path.join(__dirname, "../migrations/001_postgres.sql"),
        "utf8",
      ),
    );
    for (const table of tables) {
      const rows = sqlite.prepare(`SELECT * FROM "${table}"`).iterate();
      let imported = 0;
      for (const row of rows) {
        imported++;
        const columns = Object.keys(row);
        if (columns.some((c) => !/^[a-z_]+$/.test(c)))
          throw Error("Unexpected column");
        const params = columns.map((_, i) => `$${i + 1}`).join(",");
        await pg.query(
          `INSERT INTO "${table}" (${columns.map((c) => `"${c}"`).join(",")}) VALUES (${params})`,
          columns.map((c) =>
            row[c] instanceof Uint8Array ? Buffer.from(row[c]) : row[c],
          ),
        );
      }
      const count = await pg.query(`SELECT COUNT(*)::int AS n FROM "${table}"`);
      if (count.rows[0].n !== imported)
        throw new Error(`Row count mismatch in ${table}`);
      console.log(`${table}: ${imported} rows`);
    }
    for (const table of identityTables)
      await pg.query(
        `SELECT setval(pg_get_serial_sequence('"${table}"','id'), COALESCE((SELECT MAX(id) FROM "${table}"), 1), EXISTS (SELECT 1 FROM "${table}"))`,
      );
    await pg.query("COMMIT");
    console.log(
      `Import committed to schema ${schema}. Use this same PG_SCHEMA for the application.`,
    );
  } catch (err) {
    await pg.query("ROLLBACK");
    throw err;
  } finally {
    sqlite.close();
    pg.release();
    await pool.end();
  }
}
main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
