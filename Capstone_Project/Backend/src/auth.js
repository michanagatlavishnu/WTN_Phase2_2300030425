const crypto = require("node:crypto");
const { db, event, queueMail } = require("./db");
const { json, fail, required, tokenHash, requireRole } = require("./common");
const { emailConfigured } = require("./email");
const { verifyFirebaseToken } = require("./firebase-auth");
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}
function verify(password, stored) {
  const [salt, hash] = stored.split(":");
  const actual = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actual, Buffer.from(hash, "hex"));
}
async function login(res, user) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = Date.now() + 7 * 86400000;
  await db.run(
    "INSERT INTO sessions(token_hash,user_id,expires_at) VALUES ($1,$2,$3)",
    tokenHash(token),
    user.id,
    expires,
  );
  res.setHeader(
    "Set-Cookie",
    `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800${process.env.COOKIE_SECURE === "1" ? "; Secure" : ""}`,
  );
  return json(res, 200, {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
}
async function limit(key, max, window) {
  const now = Date.now();

  await db.transaction(async () => {
    await db.run("SELECT pg_advisory_xact_lock(hashtext($1))", key);
    const row = await db.one("SELECT * FROM rate_limits WHERE key=$1", key);
    if (!row || row.reset_at <= now)
      await db.run(
        "INSERT INTO rate_limits(key,count,reset_at) VALUES($1,1,$2) ON CONFLICT(key) DO UPDATE SET count=1,reset_at=excluded.reset_at",
        key,
        now + window,
      );
    else if (row.count >= max)
      fail(429, "Too many attempts. Please try again later.");
    else await db.run("UPDATE rate_limits SET count=count+1 WHERE key=$1", key);
  });
}
module.exports = async ({ req, res, url, data, user }) => {
  if (req.method === "GET" && url.pathname === "/api/auth/firebase/config")
    return json(res, 200, {
      enabled: Boolean(
        process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_WEB_API_KEY,
      ),
      apiKey: process.env.FIREBASE_WEB_API_KEY || null,
      authDomain: process.env.FIREBASE_PROJECT_ID
        ? `${process.env.FIREBASE_PROJECT_ID}.firebaseapp.com`
        : null,
    });
  if (
    req.method === "POST" &&
    (url.pathname === "/api/auth/firebase/link" ||
      url.pathname === "/api/auth/firebase/login")
  ) {
    const linking = url.pathname.endsWith("/link");
    if (linking) requireRole(user, "student", "recruiter", "officer");
    if (linking) await limit(`firebase-link-${user.id}`, 30, 15 * 60000);
    const identity = await verifyFirebaseToken(
      required(data.idToken, "Firebase token", 8192),
    );
    if (linking) {
      if (identity.email !== user.email.toLowerCase())
        fail(403, "Firebase email must match your PlacementHub account email.");
      const existing = await db.one(
        "SELECT user_id FROM firebase_accounts WHERE firebase_uid=$1",
        identity.uid,
      );
      if (existing && existing.user_id !== user.id)
        fail(409, "This Firebase account is already linked to another user.");
      const current = await db.one(
        "SELECT firebase_uid FROM firebase_accounts WHERE user_id=$1",
        user.id,
      );
      if (current && current.firebase_uid !== identity.uid)
        fail(
          409,
          "This account is already linked to a different Firebase account.",
        );
      if (!current)
        await db.run(
          "INSERT INTO firebase_accounts(firebase_uid,user_id) VALUES($1,$2)",
          identity.uid,
          user.id,
        );
      return json(res, 200, { ok: true });
    }
    const linked = await db.one(
      "SELECT u.id,u.name,u.email,u.role FROM users u JOIN firebase_accounts f ON f.user_id=u.id WHERE f.firebase_uid=$1",
      identity.uid,
    );
    if (!linked || linked.email.toLowerCase() !== identity.email)
      fail(
        403,
        "Firebase account is not linked. Sign in with your existing account and link it first.",
      );
    if (process.env.NODE_ENV === "production" && linked.role !== "officer") {
      const access = await db.one(
        "SELECT verified,approved FROM account_access WHERE user_id=$1",
        linked.id,
      );
      if (!access?.verified || !access?.approved)
        fail(
          403,
          "Your PlacementHub account must be verified and approved before signing in.",
        );
    }
    return login(res, linked);
  }
  if (req.method === "GET" && url.pathname === "/api/auth/setup")
    return json(res, 200, { needsOfficer: false, setupKeyRequired: false });
  if (req.method === "GET" && url.pathname === "/api/auth/me")
    return json(res, 200, { user });
  const officerCreatesStudent =
    req.method === "POST" && url.pathname === "/api/auth/students";
  const officerCreatesOfficer =
    req.method === "POST" && url.pathname === "/api/auth/officers";
  if (officerCreatesStudent || officerCreatesOfficer) {
    requireRole(user, "officer");
    data = { ...data, role: officerCreatesStudent ? "student" : "officer" };
  }
  if (
    req.method === "POST" &&
    (url.pathname === "/api/auth/register" ||
      officerCreatesStudent ||
      officerCreatesOfficer)
  ) {
    const name = required(data.name, "Name", 120),
      email = required(data.email, "Email", 200).toLowerCase(),
      password = required(data.password, "Password", 200),
      role = required(data.role, "Role", 20);
    if (
      !/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$/i.test(
        email,
      )
    )
      fail(400, "Enter a valid email address.");
    if (password.length < 10)
      fail(400, "Password must contain at least 10 characters.");
    if (!["student", "recruiter", "officer"].includes(role))
      fail(400, "Invalid role.");
    if (
      role === "student" &&
      process.env.NODE_ENV === "production" &&
      !process.env.STUDENT_EMAIL_DOMAINS.split(",")
        .map((s) => s.trim().toLowerCase())
        .includes(email.split("@")[1])
    )
      fail(403, "Use an approved university email address.");
    const passwordHash = hashPassword(password);
    if (role === "officer" && user?.role !== "officer")
      await limit("officer-registration", 5, 15 * 60000);

    let newUser,
      pending = false;
    await db.transaction(async () => {
      await db.run("LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE");
      const exists = await db.one(
        "SELECT 1 FROM users WHERE role='officer' LIMIT 1",
      );
      if (role === "officer" && user?.role !== "officer") {
        const key =
          !exists && process.env.NODE_ENV === "production"
            ? process.env.SETUP_KEY
            : process.env.OFFICER_REGISTRATION_KEY;
        if (!key || key.length < 24)
          fail(
            403,
            "Officer registration is not enabled. Contact a placement officer.",
          );
        const provided =
            typeof data.setup_key === "string"
              ? Buffer.from(data.setup_key)
              : Buffer.alloc(0),
          expected = Buffer.from(key);
        if (
          provided.length !== expected.length ||
          !crypto.timingSafeEqual(provided, expected)
        )
          fail(403, "Invalid officer registration key.");
      }
      const result = await db.one(
        "INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id",
        name,
        email,
        passwordHash,
        role,
      );
      if (role === "student")
        await db.run("INSERT INTO students(user_id) VALUES ($1)", result.id);
      newUser = await db.one(
        "SELECT id,name,email,role FROM users WHERE id=$1",
        result.id,
      );
      pending = process.env.NODE_ENV === "production" && role !== "officer";
      if (pending) {
        const token = crypto.randomBytes(32).toString("hex"),
          expires = Date.now() + 24 * 3600000;
        await db.run(
          "INSERT INTO account_access(user_id,verified,approved) VALUES($1,0,$2)",
          newUser.id,
          role === "student" ? 1 : 0,
        );
        await db.run(
          "INSERT INTO email_verifications(token_hash,user_id,expires_at) VALUES($1,$2,$3)",
          tokenHash(token),
          newUser.id,
          expires,
        );
        await queueMail(
          newUser.email,
          "Verify your PlacementHub email",
          `Open this link within 24 hours to verify your email:\n\n${new URL(process.env.PUBLIC_URL).origin}/#verify=${token}\n\nIf you did not register, ignore this message.`,
          expires,
        );
      }
      await event("users");
    });
    if (pending)
      return json(res, 202, {
        message: officerCreatesStudent
          ? "Student account created. The student must verify their email before signing in."
          : "Check your email to verify your account. Recruiter accounts also require officer approval.",
      });
    if (user) return json(res, 201, { user: newUser });
    return login(res, newUser);
  }
  if (req.method === "POST" && url.pathname === "/api/auth/login") {
    const email = required(data.email, "Email", 200).toLowerCase(),
      password = required(data.password, "Password", 200);
    await limit("login:" + tokenHash(email), 10, 15 * 60000);
    const found = await db.one(
      "SELECT * FROM users WHERE lower(email)=lower($1)",
      email,
    );
    if (!found || !verify(password, found.password_hash))
      fail(401, "Invalid email or password.");
    if (process.env.NODE_ENV === "production" && found.role !== "officer") {
      const access = await db.one(
        "SELECT * FROM account_access WHERE user_id=$1",
        found.id,
      );
      if (!access?.verified || !access?.approved)
        fail(
          403,
          "Verify your email and, for recruiters, obtain officer approval before signing in.",
        );
    }
    await db.run(
      "DELETE FROM rate_limits WHERE key=$1",
      "login:" + tokenHash(email),
    );
    return login(res, found);
  }
  if (req.method === "POST" && url.pathname === "/api/auth/verify-email") {
    const token = required(data.token, "Token", 64);
    if (!/^[a-f0-9]{64}$/.test(token)) fail(400, "Invalid verification link.");

    await db.transaction(async () => {
      const entry = await db.one(
        "SELECT * FROM email_verifications WHERE token_hash=$1 AND expires_at>$2 FOR UPDATE",
        tokenHash(token),
        Date.now(),
      );
      if (!entry) fail(400, "Verification link is invalid or expired.");
      await db.run(
        "UPDATE account_access SET verified=1 WHERE user_id=$1",
        entry.user_id,
      );
      await db.run(
        "DELETE FROM email_verifications WHERE user_id=$1",
        entry.user_id,
      );
      await event("users");
    });
    return json(res, 200, { ok: true });
  }
  if (
    req.method === "POST" &&
    url.pathname === "/api/auth/resend-verification"
  ) {
    const email = required(data.email, "Email", 200).toLowerCase();
    await limit("verify:" + tokenHash(email), 3, 60 * 60000);
    const found = await db.one(
      "SELECT u.id,u.email,u.role,a.verified FROM users u LEFT JOIN account_access a ON a.user_id=u.id WHERE lower(u.email)=lower($1) AND u.role!='officer'",
      email,
    );
    const domainAllowed =
      process.env.NODE_ENV !== "production" ||
      found?.role !== "student" ||
      process.env.STUDENT_EMAIL_DOMAINS.split(",")
        .map((s) => s.trim().toLowerCase())
        .includes(email.split("@")[1]);
    if (
      found &&
      !found.verified &&
      domainAllowed &&
      process.env.PUBLIC_URL &&
      emailConfigured()
    ) {
      const token = crypto.randomBytes(32).toString("hex"),
        expires = Date.now() + 24 * 3600000;

      await db.transaction(async () => {
        await db.run(
          "INSERT INTO account_access(user_id,verified,approved) VALUES($1,0,$2) ON CONFLICT DO NOTHING",
          found.id,
          found.role === "student" ? 1 : 0,
        );
        await db.run(
          "DELETE FROM email_verifications WHERE user_id=$1",
          found.id,
        );
        await db.run(
          "INSERT INTO email_verifications(token_hash,user_id,expires_at) VALUES($1,$2,$3)",
          tokenHash(token),
          found.id,
          expires,
        );
        await queueMail(
          found.email,
          "Verify your PlacementHub email",
          `Open this link within 24 hours to verify your email:\n\n${new URL(process.env.PUBLIC_URL).origin}/#verify=${token}\n\nIf you did not register, ignore this message.`,
          expires,
        );
      });
    }
    return json(res, 200, {
      message:
        "If an unverified account exists, a verification email will be sent.",
    });
  }
  if (req.method === "GET" && url.pathname === "/api/auth/accounts") {
    requireRole(user, "officer");
    return json(
      res,
      200,
      (
        await db.all(
          "SELECT u.id,u.name,u.email,u.role,COALESCE(a.verified,0) AS verified,COALESCE(a.approved,0) AS approved FROM users u LEFT JOIN account_access a ON a.user_id=u.id WHERE u.role!='officer' ORDER BY u.id DESC",
        )
      ).map((account) => ({
        ...account,
        verification_required: process.env.NODE_ENV === "production",
        approval_required:
          process.env.NODE_ENV === "production" && account.role === "recruiter",
      })),
    );
  }
  if (
    req.method === "PATCH" &&
    /^\/api\/auth\/accounts\/\d+\/approve$/.test(url.pathname)
  ) {
    requireRole(user, "officer");
    const accountId = Number(url.pathname.split("/")[4]);
    const account = await db.one(
      "SELECT id,email FROM users WHERE id=$1 AND role='recruiter'",
      accountId,
    );
    if (!account) fail(404, "Recruiter not found.");

    await db.transaction(async () => {
      await db.run(
        "INSERT INTO account_access(user_id,verified,approved) VALUES($1,0,1) ON CONFLICT(user_id) DO UPDATE SET approved=1",
        accountId,
      );
      await queueMail(
        account.email,
        "Recruiter account approved",
        "Your recruiter account has been approved. You can sign in after verifying your email address.",
      );
      await event("users");
    });
    return json(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/api/auth/forgot-password") {
    const email = required(data.email, "Email", 200).toLowerCase();
    await limit("reset:" + tokenHash(email), 3, 60 * 60000);
    const found = await db.one(
      "SELECT id,email FROM users WHERE lower(email)=lower($1)",
      email,
    );
    if (found && process.env.PUBLIC_URL && emailConfigured()) {
      const token = crypto.randomBytes(32).toString("hex"),
        expires = Date.now() + 30 * 60000;

      await db.transaction(async () => {
        await db.run("DELETE FROM password_resets WHERE user_id=$1", found.id);
        await db.run(
          "INSERT INTO password_resets(token_hash,user_id,expires_at) VALUES($1,$2,$3)",
          tokenHash(token),
          found.id,
          expires,
        );
        await queueMail(
          found.email,
          "Reset your PlacementHub password",
          `A password reset was requested for your account. Open this link within 30 minutes:\n\n${new URL(process.env.PUBLIC_URL).origin}/#reset=${token}\n\nIf you did not request this, you can ignore this email.`,
          expires,
        );
      });
    }
    return json(res, 200, {
      message: "If the address is registered, a recovery email will be sent.",
    });
  }
  if (req.method === "POST" && url.pathname === "/api/auth/reset-password") {
    const token = required(data.token, "Token", 64),
      password = required(data.password, "Password", 200);
    if (!/^[a-f0-9]{64}$/.test(token) || password.length < 10)
      fail(
        400,
        "Invalid token or password. Passwords must have at least 10 characters.",
      );
    const hash = tokenHash(token);
    if (
      !(await db.one(
        "SELECT 1 FROM password_resets WHERE token_hash=$1 AND used_at IS NULL AND expires_at>$2",
        hash,
        Date.now(),
      ))
    )
      fail(400, "This recovery link is invalid or expired.");
    const passwordHash = hashPassword(password);

    await db.transaction(async () => {
      const reset = await db.one(
        "SELECT * FROM password_resets WHERE token_hash=$1 AND used_at IS NULL AND expires_at>$2 FOR UPDATE",
        hash,
        Date.now(),
      );
      if (!reset) fail(400, "This recovery link is invalid or expired.");
      await db.run(
        "UPDATE users SET password_hash=$1 WHERE id=$2",
        passwordHash,
        reset.user_id,
      );
      await db.run("DELETE FROM sessions WHERE user_id=$1", reset.user_id);
      await db.run(
        "DELETE FROM password_resets WHERE user_id=$1",
        reset.user_id,
      );
    });
    return json(res, 200, { ok: true });
  }
  if (req.method === "POST" && url.pathname === "/api/auth/logout") {
    if (user) {
      const token = (req.headers.cookie || "")
        .split(";")
        .map((x) => x.trim())
        .find((x) => x.startsWith("session="))
        ?.slice(8);
      if (token)
        await db.run(
          "DELETE FROM sessions WHERE token_hash=$1",
          tokenHash(token),
        );
    }
    res.setHeader(
      "Set-Cookie",
      "session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0",
    );
    return json(res, 200, { ok: true });
  }
  fail(404, "Endpoint not found.");
};
