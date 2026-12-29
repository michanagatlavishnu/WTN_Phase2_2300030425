const { before, after } = require("node:test");
const { randomBytes } = require("node:crypto");
const { execFileSync } = require("node:child_process");
const name = "placement_test_" + randomBytes(8).toString("hex");
if (
  process.env.DATABASE_URL ||
  !(process.env.PGHOST || "localhost").match(/^(localhost$|127\.0\.0\.1$|\/)/)
)
  throw Error("Use local PostgreSQL with DATABASE_URL unset for tests");
Object.assign(process.env, {
  PGDATABASE: name,
  PG_SCHEMA: "test_portal",
  PGHOST: process.env.PGHOST || "/tmp",
});
for (const k of [
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "R2_ENDPOINT",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "OFFICER_REGISTRATION_KEY",
])
  delete process.env[k];
before(async () => {
  execFileSync("createdb", [name]);
  await require("../src/db").db.migrate();
});
after(async () => {
  await require("../src/postgres").pool.end();
  execFileSync("dropdb", ["--force", name]);
});
module.exports = { name };
