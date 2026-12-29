const fs = require("node:fs");
const http = require("node:http");
const { execFileSync } = require("node:child_process");
const nodemailer = require("nodemailer");
const { ping } = require("../src/scanner");
let failures = 0;
function report(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? `: ${detail}` : ""}`);
  if (!ok) failures++;
}
async function main() {
  const required = [
    "PUBLIC_URL",
    "SETUP_KEY",
    "MONITOR_KEY",
    "STUDENT_EMAIL_DOMAINS",
    "ALERT_EMAIL",
    ...(process.env.DISABLE_PDF_UPLOADS === "1" ? [] : ["CLAMD_SOCKET"]),
  ];
  for (const key of required)
    report(
      key,
      Boolean(process.env[key]) &&
        !/replace-with|example\.(?:com|edu)/i.test(process.env[key] || ""),
    );
  report("production mode", process.env.NODE_ENV === "production");
  let origin;
  try {
    origin = new URL(process.env.PUBLIC_URL);
    report(
      "public HTTPS origin",
      origin.protocol === "https:" &&
        origin.pathname === "/" &&
        !origin.search &&
        !origin.hash &&
        !origin.username &&
        !origin.password,
    );
  } catch {
    report("public HTTPS origin", false);
  }
  if (process.env.DISABLE_PDF_UPLOADS !== "1")
    report("malware scanner reachable", await ping());
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    report("Email API settings present", true, "delivery requires a real test");
  } else
    try {
      const port = Number(process.env.SMTP_PORT || 587),
        secure = process.env.SMTP_SECURE === "1" || port === 465;
      const transport = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        requireTLS: !secure,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        connectionTimeout: 10000,
        socketTimeout: 10000,
      });
      await transport.verify();
      transport.close();
      report("SMTP authentication and TLS", true);
    } catch {
      report("SMTP authentication and TLS", false);
    }
  try {
    const local = await fetch(
      `http://127.0.0.1:${Number(process.env.PORT || 4173)}/_internal/health`,
      {
        headers: { "x-monitor-key": process.env.MONITOR_KEY || "" },
        signal: AbortSignal.timeout(30000),
      },
    );
    const data = await local.json();
    for (const [key, value] of Object.entries(data.checks || {}))
      report(`local ${key}`, value === true);
    if (!data.checks) report("local readiness response", false);
  } catch {
    report("local readiness", false);
  }
  if (origin) {
    try {
      const response = await fetch(new URL("/healthz", origin), {
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
      });
      report(
        "public HTTPS endpoint",
        response.ok && (await response.json()).ok === true,
      );
    } catch {
      report("public HTTPS endpoint", false);
    }
  }
  try {
    execFileSync("npm", ["audit", "--omit=dev", "--audit-level=moderate"], {
      stdio: "ignore",
      timeout: 60000,
    });
    report("dependency audit", true);
  } catch {
    report(
      "dependency audit",
      false,
      "check npm audit and network connectivity",
    );
  }
  if (process.env.OFFSITE_S3_URI) try {
    const marker = await require("../src/db").db.one(
      "SELECT object_uri FROM backup_status",
    );
    report(
      "off-site backup destination",
      marker?.object_uri.startsWith(
        process.env.OFFSITE_S3_URI.replace(/\/$/, "") + "/",
      ),
    );
  } catch {
    report("off-site backup destination", false);
  }
  if (failures) process.exitCode = 1;
}
main().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
