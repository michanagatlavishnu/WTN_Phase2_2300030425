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
      await db.run(
        "DELETE FROM mail_queue WHERE expires_at IS NOT NULL AND expires_at<$1",
        Date.now(),
      );
      const mail = await db.one(
        "SELECT * FROM mail_queue WHERE next_attempt<=$1 ORDER BY id LIMIT 1",
        Date.now(),
      );
      if (!mail) return;
      try {
        await sendEmail({
          to: mail.recipient,
          subject: mail.subject,
          text: mail.body,
          idempotencyKey: `placement-${mail.id}-${mail.created_at}`,
        });
        await db.run("DELETE FROM mail_queue WHERE id=$1", mail.id);
      } catch (err) {
        const attempts = mail.attempts + 1;
        await db.run(
          "UPDATE mail_queue SET attempts=$1,next_attempt=$2,last_error=$3 WHERE id=$4",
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
