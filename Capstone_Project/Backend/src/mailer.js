const nodemailer = require("nodemailer");
const { db } = require("./db");
function start() {
  if (!process.env.SMTP_HOST) {
    console.log("Email delivery disabled: SMTP is not configured.");
    return;
  }
  const port = Number(process.env.SMTP_PORT || 587),
    secure = process.env.SMTP_SECURE === "1" || port === 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    requireTLS: !secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  let working = false;
  async function run() {
    if (working) return;
    working = true;
    try {
      db.prepare(
        "DELETE FROM mail_queue WHERE expires_at IS NOT NULL AND expires_at<?",
      ).run(Date.now());
      const mail = db
        .prepare(
          "SELECT * FROM mail_queue WHERE next_attempt<=? ORDER BY id LIMIT 1",
        )
        .get(Date.now());
      if (!mail) return;
      try {
        await transport.sendMail({
          from: process.env.SMTP_FROM,
          to: mail.recipient,
          subject: mail.subject,
          text: mail.body,
        });
        db.prepare("DELETE FROM mail_queue WHERE id=?").run(mail.id);
      } catch (err) {
        const attempts = mail.attempts + 1;
        db.prepare(
          "UPDATE mail_queue SET attempts=?,next_attempt=?,last_error=? WHERE id=?",
        ).run(
          attempts,
          Date.now() + Math.min(3600000, 30000 * 2 ** Math.min(attempts, 7)),
          String(err.code || "SMTP delivery failed").slice(0, 120),
          mail.id,
        );
        console.error(
          `Email delivery failed (queue ${mail.id}): ${err.code || "SMTP error"}`,
        );
      }
    } catch (err) {
      console.error("Mail queue error:", err.message);
    } finally {
      working = false;
    }
  }
  setInterval(
    run,
    Math.max(500, Number(process.env.MAIL_POLL_MS) || 5000),
  ).unref();
  run();
}
module.exports = { start };
