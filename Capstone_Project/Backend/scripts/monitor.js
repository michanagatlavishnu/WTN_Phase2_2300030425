const http = require("node:http");
const nodemailer = require("nodemailer");
const port = Number(process.env.PORT || 4173);
function request() {
  return new Promise((resolve, reject) => {
    const r = http.get(
      {
        host: "127.0.0.1",
        port,
        path: "/_internal/health",
        headers: { "x-monitor-key": process.env.MONITOR_KEY || "" },
        timeout: 30000,
      },
      (res) => {
        let data = "";
        res.setEncoding("utf8");
        res.on("data", (x) => (data += x));
        res.on("end", () => {
          try {
            const dataObj = JSON.parse(data);
            if (!dataObj.checks) throw Error("Invalid health response");
            resolve(dataObj);
          } catch {
            reject(new Error("Invalid health response"));
          }
        });
      },
    );
    r.on("error", reject);
    r.on("timeout", () => r.destroy(new Error("Health check timed out")));
  });
}
async function main() {
  let result;
  try {
    result = await request();
  } catch {
    result = { ok: false, checks: { gateway: false } };
  }
  if (result.ok) {
    console.log("All readiness checks passed.");
    return;
  }
  const failed = Object.entries(result.checks || {})
    .filter(([, ok]) => !ok)
    .map(([name]) => name)
    .join(", ");
  console.error(`Readiness failure: ${failed}`);
  if (
    !process.env.ALERT_EMAIL ||
    !process.env.SMTP_HOST ||
    !process.env.SMTP_FROM
  )
    throw new Error("Health alert email is not configured.");
  const smtpPort = Number(process.env.SMTP_PORT || 587),
    secure = process.env.SMTP_SECURE === "1" || smtpPort === 465;
  const mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: smtpPort,
    secure,
    requireTLS: !secure,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
    connectionTimeout: 15000,
    socketTimeout: 30000,
  });
  await mailer.sendMail({
    from: process.env.SMTP_FROM,
    to: process.env.ALERT_EMAIL,
    subject: "PlacementHub health check failed",
    text: `The following readiness checks failed: ${failed}. Check systemd logs, disk space, the backup timer, and service status.`,
  });
  throw new Error("Readiness checks failed. Alert sent.");
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
