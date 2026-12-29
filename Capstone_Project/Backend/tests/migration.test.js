require("./database");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const { db, event, notify } = require("../src/db");
test("legacy import preserves IDs and binary content and refuses a second import", (t) => {
  const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "legacy-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const source = path.join(dir, "legacy.sqlite");
  const legacy = new DatabaseSync(source);
  legacy.exec(fs.readFileSync(path.join(__dirname, "legacy.sql"), "utf8"));
  legacy.exec(
    "INSERT INTO users(id,name,email,password_hash,role) VALUES(42,'Student','student@example.test','opaque','student');INSERT INTO resumes(student_id,content) VALUES(42,x'00ff02');",
  );
  legacy.close();
  const run = () =>
    execFileSync(process.execPath, ["scripts/import-sqlite-postgres.js"], {
      env: { ...process.env, PG_SCHEMA: "legacy", SQLITE_SOURCE: source },
      stdio: "pipe",
    });
  run();
  assert.throws(run, /already exists/);
  return (async () => {
    assert.deepEqual(
      (await db.one("SELECT content FROM legacy.resumes WHERE student_id=42"))
        .content,
      Buffer.from([0, 255, 2]),
    );
    assert.equal(
      (
        await db.one(
          "INSERT INTO legacy.users(name,email,password_hash,role) VALUES('Next','next@example.test','test','student') RETURNING id",
        )
      ).id,
      43,
    );
  })();
});
test("rollback includes notifications, queued mail and events", async () => {
  await assert.rejects(
    db.transaction(async () => {
      const { id } = await db.one(
        "INSERT INTO users(name,email,password_hash,role) VALUES('A','a@example.test','test','student') RETURNING id",
      );
      await notify(id, "testing");
      await event("testing");
      throw Error("abort");
    }),
    /abort/,
  );
  for (const table of ["users", "notifications", "events", "mail_queue"])
    assert.equal((await db.one("SELECT COUNT(*) AS n FROM " + table)).n, 0);
});
