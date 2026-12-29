const fs = require("node:fs");
const { Pool, types } = require("pg");
const schema =
  process.env.PG_SCHEMA || process.env.PG_IMPORT_SCHEMA || "placement_import";
if (
  !/^[a-z][a-z0-9_]{0,47}$/.test(schema) ||
  /^(public|information_schema|pg_.*)$/.test(schema)
)
  throw Error("Choose a dedicated PG_SCHEMA");
function connection() {
  const raw = process.env.DATABASE_URL;
  if (!raw) {
    if (
      process.env.NODE_ENV === "production" &&
      !process.env.PGHOST?.startsWith("/")
    )
      throw Error("DATABASE_URL required");
    return {};
  }
  const url = new URL(raw);
  if (!["postgres:", "postgresql:"].includes(url.protocol))
    throw Error("Expected a PostgreSQL URL");
  const ca = process.env.PGSSLROOTCERT;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  return {
    host: url.hostname.replace(/^\[|\]$/g, ""),
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    ssl:
      local && !ca && process.env.NODE_ENV !== "production"
        ? false
        : {
            rejectUnauthorized: true,
            ...(ca ? { ca: fs.readFileSync(ca, "utf8") } : {}),
          },
  };
}
function cliEnv() {
  const c = connection();
  if (!c.host) return process.env;
  return {
    ...process.env,
    PGHOST: c.host,
    PGPORT: String(c.port),
    PGUSER: c.user,
    PGPASSWORD: c.password,
    PGDATABASE: c.database,
    PGSSLMODE: c.ssl ? "verify-full" : "disable",
  };
}
types.setTypeParser(20, (value) => {
  const n = Number(value);
  if (!Number.isSafeInteger(n)) throw Error("Integer out of range");
  return n;
});
const pool = new Pool({
  ...connection(),
  options: "-c search_path=" + schema + " -c timezone=UTC",
  max: 1,
  connectionTimeoutMillis: 15000,
  allowExitOnIdle: true,
});
pool.on("error", (e) => console.error("PostgreSQL connection lost", e.code));
module.exports = { pool, schema, cliEnv };
