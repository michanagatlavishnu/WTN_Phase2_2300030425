const { createEmailSender } = require("./email");
const { db } = require("./db");
function start() {
  const sendEmail = createEmailSender();
  if (!sendEmail) {
    console.log("Email delivery disabled: no email provider is configured.");
    return;
  }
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
        await sendEmail({
          to: mail.recipient,
          subject: mail.subject,
          text: mail.body,
          idempotencyKey: `placement-${mail.id}-${mail.created_at}`,
        });
        db.prepare("DELETE FROM mail_queue WHERE id=?").run(mail.id);
      } catch (err) {
        const attempts = mail.attempts + 1;
        db.prepare(
          "UPDATE mail_queue SET attempts=?,next_attempt=?,last_error=? WHERE id=?",
        ).run(
          attempts,
          Date.now() + Math.min(3600000, 30000 * 2 ** Math.min(attempts, 7)),
          String(err.code || "EMAIL_DELIVERY_FAILED").slice(0, 120),
          mail.id,
        );
        console.error(
          `Email delivery failed (queue ${mail.id}): ${err.code || "provider error"}`,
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
