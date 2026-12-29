const fs = require("node:fs");
const path = require("node:path");
const dataDir = process.env.DATA_DIR || path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });

const { pool, schema } = require("./postgres");
const { AsyncLocalStorage } = require("node:async_hooks");
const transactions = new AsyncLocalStorage();
const db = {
  async run(sql, ...values) {
    return (transactions.getStore() || pool).query(sql, values);
  },
  async all(sql, ...values) {
    return (await db.run(sql, ...values)).rows;
  },
  async one(sql, ...values) {
    return (await db.all(sql, ...values))[0];
  },
  async transaction(work) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await transactions.run(client, work);
      await client.query("COMMIT");
      return result;
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  },
  async migrate() {
    await db.transaction(async () => {
      await db.run(
        "SELECT pg_advisory_xact_lock(hashtext(current_database() || 'placement-migrate'))",
      );
      await db.run('CREATE SCHEMA IF NOT EXISTS "' + schema + '"');
      await db.run(
        fs.readFileSync(
          path.join(__dirname, "../migrations/001_postgres.sql"),
          "utf8",
        ),
      );
    });
  },
};
async function event(topic) {
  await db.run("INSERT INTO events(topic) VALUES ($1)", topic);
}
async function queueMail(recipient, subject, text, expiresAt = null) {
  await db.run(
    "INSERT INTO mail_queue(recipient,subject,body,created_at,expires_at) VALUES ($1,$2,$3,$4,$5)",
    recipient,
    subject,
    text,
    Date.now(),
    expiresAt,
  );
}
async function notify(userId, message) {
  await db.run(
    "INSERT INTO notifications(user_id,message) VALUES ($1,$2)",
    userId,
    message,
  );
  const recipient = await db.one("SELECT email FROM users WHERE id=$1", userId);
  if (recipient)
    await queueMail(recipient.email, "PlacementHub notification", message);
}
module.exports = { db, event, notify, queueMail, dataDir };
