const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

// Local development needs a way to create the first officer without allowing
// anyone who can open the website to grant themselves administrator access.
function localOfficerKey(dataDirectory) {
  fs.mkdirSync(dataDirectory, { recursive: true, mode: 0o700 });
  const keyPath = path.join(dataDirectory, "officer-registration.key");
  try {
    fs.writeFileSync(keyPath, crypto.randomBytes(32).toString("hex"), {
      flag: "wx",
      mode: 0o600,
    });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  const key = fs.readFileSync(keyPath, "utf8").trim();
  if (key.length < 24)
    throw new Error("The local officer registration key is invalid.");
  return { key, keyPath };
}

module.exports = { localOfficerKey };
