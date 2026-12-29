const { execFileSync } = require("node:child_process");
const { pool, schema, cliEnv } = require("../src/postgres");
const path = require("node:path");
async function restore() {
  if (!process.argv[2])
    throw Error("Supply a trusted .dump archive and an empty target database");
  const file = path.resolve(process.argv[2]);
  if (
    (await pool.query("SELECT 1 FROM pg_namespace WHERE nspname=$1", [schema]))
      .rowCount
  )
    throw Error("Target schema already exists");
  const options = { env: cliEnv(), stdio: "inherit" };
  execFileSync(
    "pg_restore",
    [
      "--no-password",
      "--single-transaction",
      "--no-owner",
      "--no-acl",
      "--dbname",
      options.env.PGDATABASE || process.env.USER,
      file,
    ],
    options,
  );
  await pool.query("SELECT 1 FROM users LIMIT 1");
  console.log("Restored", schema);
}
restore()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
