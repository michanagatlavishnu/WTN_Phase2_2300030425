const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const { pool, schema, cliEnv } = require("../src/postgres");
const { db, dataDir } = require("../src/db");
function digest(file) {
  const hash = crypto.createHash("sha256"),
    buffer = Buffer.alloc(65536);
  const fd = fs.openSync(file, "r");
  try {
    let n;
    while ((n = fs.readSync(fd, buffer, 0, buffer.length, null)))
      hash.update(buffer.subarray(0, n));
    return hash.digest("hex");
  } finally {
    fs.closeSync(fd);
  }
}
async function uploadAndVerify(target, uri) {
  if (
    !/^s3:\/\/[a-z0-9][a-z0-9.-]{1,61}[a-z0-9](?:\/[a-zA-Z0-9._\/-]*)?$/.test(
      uri,
    ) ||
    uri.includes("..")
  )
    throw new Error("OFFSITE_S3_URI must be an S3 bucket or prefix.");
  const remote = `${uri.replace(/\/$/, "")}/${path.basename(target)}`;
  const cli = process.env.AWS_CLI || "aws";
  const r2Endpoint = process.env.R2_ENDPOINT;
  if (
    r2Endpoint &&
    !/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(r2Endpoint)
  )
    throw new Error(
      "R2_ENDPOINT must be your Cloudflare account's HTTPS R2 endpoint.",
    );
  const endpointArgs = r2Endpoint
    ? ["--endpoint-url", r2Endpoint, "--region", "auto"]
    : [];
  const common = { stdio: "pipe", timeout: 120000, env: process.env };
  const copy = path.join(
    path.dirname(target),
    `.verify-${crypto.randomBytes(12).toString("hex")}.dump`,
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
        ...(r2Endpoint
          ? []
          : ["--sse", "AES256", "--checksum-algorithm", "SHA256"]),
        ...endpointArgs,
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
        ...(r2Endpoint ? [] : ["--checksum-mode", "ENABLED"]),
        ...endpointArgs,
      ],
      common,
    );
    if (digest(target) !== digest(copy))
      throw new Error("Off-site backup verification failed: hashes differ.");
    await db.run(
      "INSERT INTO backup_status(object_uri,sha256) VALUES($1,$2) ON CONFLICT(singleton) DO UPDATE SET verified_at=now(),object_uri=excluded.object_uri,sha256=excluded.sha256",
      remote,
      digest(target),
    );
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
  const name = `placement-${new Date().toISOString().replace(/[:.]/g, "-")}-${crypto.randomBytes(4).toString("hex")}.dump`;
  const target = path.resolve(directory, name);
  const fd = fs.openSync(target, "wx", 0o600);
  fs.closeSync(fd);
  let verified = false;
  try {
    execFileSync(
      "pg_dump",
      [
        "--no-password",
        "--format=custom",
        "--schema",
        schema,
        "--file",
        target,
      ],
      { env: cliEnv(), stdio: "pipe" },
    );
    execFileSync("pg_restore", ["--file=/dev/null", target], { stdio: "pipe" });
    verified = true;
    console.log(`Local backup created: ${target}`);
    if (process.env.OFFSITE_S3_URI)
      console.log(
        `Off-site backup uploaded and verified: ${await uploadAndVerify(target, process.env.OFFSITE_S3_URI)}`,
      );
  } catch (err) {
    if (!verified && fs.existsSync(target)) fs.unlinkSync(target);
    else if (verified)
      console.error(
        "Local verified backup retained; off-site verification did not complete.",
      );
    throw err;
  }
}
main()
  .finally(() => pool.end())
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
