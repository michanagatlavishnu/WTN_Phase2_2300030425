const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { localOfficerKey } = require("../src/local-officer-key");

test("local officer key is private and remains stable across restarts", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "placement-key-"));
  const first = localOfficerKey(directory);
  const second = localOfficerKey(directory);
  assert.equal(first.key, second.key);
  assert.equal(first.key.length, 64);
  assert.equal(fs.statSync(first.keyPath).mode & 0o777, 0o600);
});
