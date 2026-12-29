const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { backup, DatabaseSync } = require("node:sqlite");
const { db, dataDir } = require("../src/db");
function digest(file) {
  return crypto
    .createHash("sha256")
    .update(fs.readFileSync(file))
    .digest("hex");
}
function uploadAndVerify(target, uri) {
  if (
    !/^s3:\/\/[a-z0-9][a-z0-9.-]{1,61}[a-z0-9](?:\/[a-zA-Z0-9._\/-]*)?$/.test(
      uri,
    ) ||
    uri.includes("..")
  )
    throw new Error("OFFSITE_S3_URI must be an S3 bucket or prefix.");
  const remote = `${uri.replace(/\/$/, "")}/${path.basename(target)}`;
  const cli = process.env.AWS_CLI || "aws";
  const common = { stdio: "pipe", timeout: 120000, env: process.env };
  const copy = path.join(
    path.dirname(target),
    `.verify-${crypto.randomBytes(12).toString("hex")}.sqlite`,
  );
  try {
    execFileSync(
      cli,
      [
        "s3",
        "cp",
        target,
        remote,
        "--only-show-errors",
        "--sse",
        "AES256",
        "--checksum-algorithm",
        "SHA256",
      ],
      common,
    );
    execFileSync(
      cli,
      [
        "s3",
        "cp",
        remote,
        copy,
        "--only-show-errors",
        "--checksum-mode",
        "ENABLED",
      ],
      common,
    );
    if (digest(target) !== digest(copy))
      throw new Error("Off-site backup verification failed: hashes differ.");
    const marker = path.join(dataDir, "last-offsite-backup.json");
    const temp = marker + "." + crypto.randomBytes(8).toString("hex");
    fs.writeFileSync(
      temp,
      JSON.stringify({
        verifiedAt: new Date().toISOString(),
        sha256: digest(target),
        object: remote,
      }),
      { mode: 0o600, flag: "wx" },
    );
    fs.renameSync(temp, marker);
    return remote;
  } finally {
    if (fs.existsSync(copy)) fs.unlinkSync(copy);
  }
}
async function main() {
  const directory = process.env.BACKUP_DIR;
  if (!directory)
    throw new Error("Set BACKUP_DIR to a private backup directory.");
  if (process.env.NODE_ENV === "production" && !process.env.OFFSITE_S3_URI)
    throw new Error("OFFSITE_S3_URI is required in production.");
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const name = `placement-${new Date().toISOString().replace(/[:.]/g, "-")}-${crypto.randomBytes(4).toString("hex")}.sqlite`;
  const target = path.resolve(directory, name);
  const fd = fs.openSync(target, "wx", 0o600);
  fs.closeSync(fd);
  let verified = false;
  try {
    await backup(db, target);
    const check = new DatabaseSync(target, { readOnly: true });
    try {
      if (
        check.prepare("PRAGMA integrity_check").get().integrity_check !== "ok"
      )
        throw new Error("Backup integrity check failed.");
    } finally {
      check.close();
    }
    verified = true;
    console.log(`Local backup created: ${target}`);
    if (process.env.OFFSITE_S3_URI)
      console.log(
        `Off-site backup uploaded and verified: ${uploadAndVerify(target, process.env.OFFSITE_S3_URI)}`,
      );
  } catch (err) {
    if (!verified && fs.existsSync(target)) fs.unlinkSync(target);
    else if (verified)
      console.error(
        "Local verified backup retained; off-site verification did not complete.",
      );
    throw err;
  } finally {
    db.close();
  }
}
main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
