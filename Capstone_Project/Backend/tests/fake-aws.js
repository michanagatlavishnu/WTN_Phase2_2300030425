#!/usr/bin/env node
// Local integration fixture: emulates the subset of `aws s3 cp` used by the backup job.
const fs = require("node:fs"),
  path = require("node:path");
const [, , service, command, source, destination] = process.argv;
if (service !== "s3" || command !== "cp") process.exit(2);
if (process.env.EXPECT_R2_ENDPOINT) {
  const args = process.argv.slice(6);
  if (!args.includes("--endpoint-url") || args[args.indexOf("--endpoint-url") + 1] !== process.env.EXPECT_R2_ENDPOINT ||
      args.includes("--sse") || args.includes("--checksum-algorithm") || args.includes("--checksum-mode")) process.exit(3);
}
function local(value) {
  if (!value.startsWith("s3://")) return value;
  return path.join(process.env.FAKE_BUCKET_DIR, value.slice(5));
}
fs.mkdirSync(path.dirname(local(destination)), { recursive: true });
fs.copyFileSync(local(source), local(destination));
if (process.env.FAKE_S3_CORRUPT === "1" && source.startsWith("s3://"))
  fs.appendFileSync(local(destination), "corrupted");
