const crypto = require("node:crypto");
const { db } = require("./db");
function json(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(JSON.stringify(data));
}
function fail(status, message) {
  const e = new Error(message);
  e.status = status;
  throw e;
}
function requireRole(user, ...roles) {
  if (!user) fail(401, "Please sign in.");
  if (!roles.includes(user.role))
    fail(403, "You do not have permission for this action.");
}
function required(value, name, max = 300) {
  if (typeof value !== "string" || !value.trim())
    fail(400, `${name} is required.`);
  if (value.length > max)
    fail(400, `${name} is too long. Use up to ${max} characters.`);
  return value.trim();
}
function optional(value, max = 2000) {
  if (value == null) return "";
  if (typeof value !== "string" || value.length > max)
    fail(400, `Text must be at most ${max} characters.`);
  return value.trim();
}
function number(value, name, min, max, nullable = false) {
  if ((value === "" || value == null) && nullable) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < min || n > max)
    fail(400, `${name} must be between ${min} and ${max}.`);
  return n;
}
function id(value) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1) fail(400, "Invalid record ID.");
  return n;
}
function tokenHash(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
async function getUser(req) {
  const cookie = (req.headers.cookie || "")
    .split(";")
    .map((x) => x.trim())
    .find((x) => x.startsWith("session="));
  if (!cookie) return null;
  const token = cookie.slice(8);
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const user = await db.one(
    "SELECT u.id,u.name,u.email,u.role FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=$1 AND s.expires_at>$2",
    tokenHash(token),
    Date.now(),
  );
  if (
    user &&
    process.env.NODE_ENV === "production" &&
    user.role === "recruiter"
  ) {
    const access = await db.one(
      "SELECT verified,approved FROM account_access WHERE user_id=$1",
      user.id,
    );
    if (!access?.approved) return null;
  }
  return user || null;
}
function body(req) {
  return new Promise((resolve, reject) => {
    let chunks = [],
      size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 65536) {
        reject(
          Object.assign(new Error("Request is too large."), { status: 413 }),
        );
        req.destroy();
      } else chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(
          chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {},
        );
      } catch {
        reject(Object.assign(new Error("Invalid JSON."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}
function validDate(v, name = "Date") {
  const s = required(v, name, 40);
  if (!Number.isFinite(Date.parse(s))) fail(400, `${name} is invalid.`);
  return s;
}
module.exports = {
  json,
  fail,
  requireRole,
  required,
  optional,
  number,
  id,
  tokenHash,
  getUser,
  body,
  validDate,
};
