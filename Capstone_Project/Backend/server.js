const { spawn } = require("node:child_process");
const path = require("node:path");
const crypto = require("node:crypto");
process.env.GATEWAY_SECRET = crypto.randomBytes(32).toString("hex");
if (
  process.env.NODE_ENV !== "production" &&
  !process.env.OFFICER_REGISTRATION_KEY
) {
  const { localOfficerKey } = require("./src/local-officer-key");
  const dataDirectory = process.env.DATA_DIR || path.join(__dirname, "data");
  const local = localOfficerKey(dataDirectory);
  process.env.OFFICER_REGISTRATION_KEY = local.key;
  console.log(`Local officer registration key file: ${local.keyPath}`);
}
if (process.env.NODE_ENV === "production") {
  for (const key of [
    "PUBLIC_URL",
    "SETUP_KEY",
    "STUDENT_EMAIL_DOMAINS",
    ...(process.env.DISABLE_PDF_UPLOADS === "1" ? [] : ["CLAMD_SOCKET"]),
    "OFFSITE_S3_URI",
    "MONITOR_KEY",
    "ALERT_EMAIL",
  ])
    if (!process.env[key]) throw new Error(`${key} is required in production`);
  if (!require("./src/email").emailConfigured())
    throw new Error(
      "Configure RESEND_API_KEY and EMAIL_FROM, or complete SMTP settings, in production",
    );
  const url = new URL(process.env.PUBLIC_URL);
  if (
    url.protocol !== "https:" ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new Error("PUBLIC_URL must be an HTTPS origin");
  if (process.env.SETUP_KEY.length < 24)
    throw new Error("SETUP_KEY must have at least 24 characters");
  if (process.env.MONITOR_KEY.length < 24)
    throw new Error("MONITOR_KEY must have at least 24 characters");
  process.env.COOKIE_SECURE = "1";
}
require("./src/db")
  .db.migrate()
  .then(start)
  .catch((e) => {
    console.error("PostgreSQL startup failed", e.code || e.message);
    process.exitCode = 1;
  });
function start() {
  let stopping = false;
  const services = [
    "auth",
    "student",
    "company",
    "placement",
    "eligibility",
    "application",
    "notification",
  ];
  const servicePortBase = Number(process.env.SERVICE_PORT_BASE || 4301);
  if (
    !Number.isInteger(servicePortBase) ||
    servicePortBase < 1024 ||
    servicePortBase > 65529
  )
    throw new Error("SERVICE_PORT_BASE must allow seven valid ports");
  const children = services.map((service, index) => {
    const child = spawn(
      process.execPath,
      [
        path.join(__dirname, "service.js"),
        service,
        String(servicePortBase + index),
      ],
      { stdio: "inherit", env: process.env },
    );
    child.on("exit", (code) => {
      if (!stopping) {
        console.error(`${service} service stopped (${code}); shutting down`);
        shutdown();
        process.exitCode = 1;
      }
    });
    return child;
  });
  function shutdown() {
    if (stopping) return;
    stopping = true;
    children.forEach((child) => child.kill());
    gateway.close();
  }
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  const gateway = require("./src/gateway").start(
    Number(process.env.PORT || 4173),
  );
}
