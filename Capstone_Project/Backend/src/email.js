const nodemailer = require("nodemailer");

function emailConfigured(env = process.env) {
  return Boolean(
    (env.RESEND_API_KEY && env.EMAIL_FROM) ||
    (env.SMTP_HOST &&
      env.SMTP_PORT &&
      env.SMTP_USER &&
      env.SMTP_PASS &&
      env.SMTP_FROM),
  );
}

function createEmailSender(env = process.env, fetchImpl = fetch) {
  if (env.RESEND_API_KEY && env.EMAIL_FROM) {
    return async (mail) => {
      const response = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
          ...(mail.idempotencyKey
            ? { "Idempotency-Key": mail.idempotencyKey }
            : {}),
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [mail.to],
          subject: mail.subject,
          text: mail.text,
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        const error = new Error(`Email API returned HTTP ${response.status}`);
        error.code = `HTTP_${response.status}`;
        throw error;
      }
    };
  }
  if (!emailConfigured(env)) return null;
  const port = Number(env.SMTP_PORT),
    secure = env.SMTP_SECURE === "1" || port === 465;
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure,
    requireTLS: !secure,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return (mail) =>
    transport.sendMail({
      from: env.SMTP_FROM,
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
    });
}

module.exports = { emailConfigured, createEmailSender };
