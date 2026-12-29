require("./database");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const tls = require("node:tls");
const net = require("node:net");
test("full placement workflow, permissions and persistence", async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "placement-test-"));
  const scannerPath = path.join(dir, "clamd.sock");
  const scanner = net.createServer((socket) => {
    socket.on("error", () => {});
    let input = Buffer.alloc(0);
    socket.on("data", (chunk) => {
      input = Buffer.concat([input, chunk]);
      if (input.subarray(0, 6).toString() === "zPING\0")
        return socket.end("PONG\0");
      const prefix = Buffer.from("zINSTREAM\0");
      if (
        input.length >= prefix.length + 4 &&
        input.subarray(0, prefix.length).equals(prefix)
      ) {
        const size = input.readUInt32BE(prefix.length);
        if (input.length >= prefix.length + 4 + size + 4) {
          const body = input.subarray(
            prefix.length + 4,
            prefix.length + 4 + size,
          );
          socket.end(
            body.includes("REJECT-ME")
              ? "stream: Test-Signature FOUND\0"
              : "stream: OK\0",
          );
        }
      }
    });
  });
  await new Promise((resolve) => scanner.listen(scannerPath, resolve));
  t.after(() => scanner.close());
  const cert = path.join(dir, "cert.pem"),
    key = path.join(dir, "key.pem");
  execFileSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-nodes",
      "-keyout",
      key,
      "-out",
      cert,
      "-days",
      "1",
      "-subj",
      "/CN=localhost",
      "-addext",
      "subjectAltName=DNS:localhost",
    ],
    { stdio: "ignore" },
  );
  const messages = [];
  const smtp = tls.createServer(
    { key: fs.readFileSync(key), cert: fs.readFileSync(cert) },
    (socket) => {
      socket.on("error", () => {});
      socket.setEncoding("utf8");
      socket.write("220 localhost ESMTP\r\n");
      let pending = "",
        inData = false,
        message = "";
      socket.on("data", (chunk) => {
        pending += chunk;
        let end;
        while ((end = pending.indexOf("\r\n")) >= 0) {
          const line = pending.slice(0, end);
          pending = pending.slice(end + 2);
          if (inData) {
            if (line === ".") {
              messages.push(message);
              message = "";
              inData = false;
              socket.write("250 queued\r\n");
            } else message += line + "\n";
          } else if (/^EHLO|^HELO/i.test(line))
            socket.write("250-localhost\r\n250 AUTH PLAIN LOGIN\r\n");
          else if (/^AUTH PLAIN/i.test(line))
            socket.write("235 authenticated\r\n");
          else if (/^MAIL FROM|^RCPT TO/i.test(line))
            socket.write("250 OK\r\n");
          else if (/^DATA/i.test(line)) {
            inData = true;
            socket.write("354 send data\r\n");
          } else if (/^QUIT/i.test(line)) {
            socket.write("221 bye\r\n");
            socket.end();
          } else socket.write("250 OK\r\n");
        }
      });
    },
  );
  await new Promise((resolve) => smtp.listen(0, resolve));
  t.after(() => smtp.close());
  const port = 45673;
  const child = spawn(process.execPath, ["server.js"], {
    cwd: path.join(__dirname, ".."),
    env: {
      ...process.env,
      NODE_ENV: "production",
      SETUP_KEY: "a-long-secret-for-test-setup",
      MONITOR_KEY: "a-long-secret-for-test-monitor",
      ALERT_EMAIL: "operator@example.test",
      CLAMD_SOCKET: scannerPath,
      OFFSITE_S3_URI: "s3://test-bucket/placementhub",
      STUDENT_EMAIL_DOMAINS: "example.test",
      DATA_DIR: dir,
      PORT: String(port),
      PUBLIC_URL: "https://placement.example.test",
      SMTP_HOST: "localhost",
      SMTP_PORT: String(smtp.address().port),
      SMTP_SECURE: "1",
      SMTP_USER: "test",
      SMTP_PASS: "test",
      SMTP_FROM: "placements@example.test",
      MAIL_POLL_MS: "500",
      NODE_EXTRA_CA_CERTS: cert,
    },
    stdio: "pipe",
  });
  let output = "";
  child.stderr.on("data", (x) => (output += x));
  child.stdout.on("data", (x) => (output += x));
  t.after(() => {
    child.kill();
  });
  async function call(route, { method = "GET", data, cookie } = {}) {
    const r = await fetch(`http://127.0.0.1:${port}/api/${route}`, {
      method,
      headers: {
        "content-type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    const body = await r.json();
    return {
      status: r.status,
      body,
      cookie: r.headers.get("set-cookie")?.split(";")[0],
    };
  }
  let ready = false;
  for (let i = 0; i < 100; i++) {
    try {
      const r = await call("auth/setup");
      if (r.status === 200) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.ok(ready, output);
  await new Promise((r) => setTimeout(r, 500));
  for (const rolePath of ["/student", "/recruiter", "/placement"]) {
    const page = await fetch(`http://127.0.0.1:${port}${rolePath}`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /PlacementHub/);
  }
  assert.equal((await call("companies")).status, 401);
  assert.equal(
    (
      await call("auth/register", {
        method: "POST",
        data: {
          name: "Officer",
          email: "officer@example.test",
          password: "password1234",
          role: "officer",
          setup_key: "wrong",
        },
      })
    ).status,
    403,
  );
  let r = await call("auth/register", {
    method: "POST",
    data: {
      name: "Officer",
      email: "officer@example.test",
      password: "password1234",
      role: "officer",
      setup_key: "a-long-secret-for-test-setup",
    },
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const officer = r.cookie;
  assert.equal(
    (
      await call("auth/register", {
        method: "POST",
        data: {
          name: "Other",
          email: "other@example.test",
          password: "password1234",
          role: "officer",
        },
      })
    ).status,
    403,
  );
  async function mailToken(kind, email) {
    for (let i = 0; i < 150; i++) {
      for (const message of messages) {
        const decoded = message
          .replace(/=\n/g, "")
          .replace(/=([0-9A-F]{2})/g, (_, hex) =>
            String.fromCharCode(parseInt(hex, 16)),
          );
        const result = decoded.match(new RegExp(`#${kind}=([a-f0-9]{64})`));
        if (decoded.includes(email) && result) return result[1];
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.fail(`Expected email was not delivered. ${output}`);
  }
  r = await call("auth/register", {
    method: "POST",
    data: {
      name: "Recruiter",
      email: "recruiter@example.test",
      password: "password1234",
      role: "recruiter",
    },
  });
  assert.equal(r.status, 202);
  assert.equal(
    (
      await call("auth/login", {
        method: "POST",
        data: { email: "recruiter@example.test", password: "password1234" },
      })
    ).status,
    403,
  );
  let token;
  const recruiterId = (
    await call("auth/accounts", { cookie: officer })
  ).body.find((x) => x.email === "recruiter@example.test").id;
  assert.equal(
    (
      await call(`auth/accounts/${recruiterId}/approve`, {
        method: "PATCH",
        cookie: officer,
        data: {},
      })
    ).status,
    200,
  );
  r = await call("auth/login", {
    method: "POST",
    data: { email: "recruiter@example.test", password: "password1234" },
  });
  assert.equal(r.status, 200);
  const recruiter = r.cookie;
  assert.equal(
    (
      await call("auth/register", {
        method: "POST",
        data: {
          name: "Not student",
          email: "x@elsewhere.test",
          password: "password1234",
          role: "student",
        },
      })
    ).status,
    403,
  );
  r = await call("auth/register", {
    method: "POST",
    data: {
      name: "Student",
      email: "student@example.test",
      password: "password1234",
      role: "student",
    },
  });
  assert.equal(r.status, 200);
  r = await call("auth/login", {
    method: "POST",
    data: { email: "student@example.test", password: "password1234" },
  });
  assert.equal(r.status, 200);
  let student = r.cookie;
  const studentId = r.body.user.id;
  r = await call("auth/forgot-password", {
    method: "POST",
    data: { email: "student@example.test" },
  });
  assert.equal(r.status, 200);
  token = await mailToken("reset", "student@example.test");
  r = await call("auth/reset-password", {
    method: "POST",
    data: { token, password: "replacement1234" },
  });
  assert.equal(r.status, 200);
  assert.equal((await call("applications", { cookie: student })).status, 401);
  assert.equal(
    (
      await call("auth/reset-password", {
        method: "POST",
        data: { token, password: "replacement1234" },
      })
    ).status,
    400,
  );
  r = await call("auth/login", {
    method: "POST",
    data: { email: "student@example.test", password: "replacement1234" },
  });
  assert.equal(r.status, 200);
  student = r.cookie;
  let upload = await fetch(`http://127.0.0.1:${port}/api/students/me/resume`, {
    method: "PUT",
    headers: { "content-type": "application/pdf", cookie: student },
    body: Buffer.from("%PDF-1.7\n%%EOF"),
  });
  assert.equal(upload.status, 200);
  assert.equal(
    (
      await fetch(`http://127.0.0.1:${port}/api/students/${studentId}/resume`, {
        headers: { cookie: recruiter },
      })
    ).status,
    403,
  );
  upload = await fetch(`http://127.0.0.1:${port}/api/students/me/resume`, {
    method: "PUT",
    headers: { "content-type": "application/pdf", cookie: student },
    body: Buffer.from("%PDF-1.7\nREJECT-ME"),
  });
  assert.equal(upload.status, 422);
  assert.deepEqual((await call("drives", { cookie: student })).body, []);
  const controller = new AbortController();
  const live = await fetch(`http://127.0.0.1:${port}/api/events`, {
    headers: { cookie: student },
    signal: controller.signal,
  });
  assert.equal(live.status, 200);
  const reader = live.body.getReader();
  await reader.read();
  r = await call("companies", {
    method: "POST",
    cookie: recruiter,
    data: { name: "Company", industry: "Technology" },
  });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const company = r.body.id;
  const update = await Promise.race([
    reader.read(),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Live update timed out")), 5000),
    ),
  ]);
  assert.match(new TextDecoder().decode(update.value), /event: update/);
  controller.abort();
  r = await call("drives", {
    method: "POST",
    cookie: recruiter,
    data: {
      company_id: company,
      title: "Engineer",
      job_type: "Full-time",
      deadline: "2099-01-01T00:00:00.000Z",
      min_cgpa: 7,
      max_backlogs: 0,
      allowed_departments: "CS",
      graduation_year: 2030,
    },
  });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const drive = r.body.id;
  assert.equal(
    (
      await call("applications", {
        method: "POST",
        cookie: student,
        data: { drive_id: drive },
      })
    ).status,
    400,
  );
  r = await call("students/me", {
    method: "PUT",
    cookie: student,
    data: { department: "CS", graduation_year: 2030, cgpa: 8, backlogs: 0 },
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(
    (await call(`eligibility/${drive}`, { cookie: student })).body.eligible,
    true,
  );
  r = await call(`eligibility/${drive}/students`, { cookie: officer });
  assert.equal(r.status, 200);
  assert.ok(r.body.students.some((s) => s.id === studentId));
  assert.equal(
    (await call(`eligibility/${drive}/students`, { cookie: recruiter })).status,
    403,
  );
  r = await call("applications", {
    method: "POST",
    cookie: student,
    data: { drive_id: drive },
  });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const application = r.body.id;
  const applicationsWithResume = await call("applications", {cookie: recruiter});
  assert.equal(applicationsWithResume.body.find(item => item.id === application).has_resume, true);
  assert.equal((await call("students/me/resume", {method:"DELETE", cookie: student})).status, 200);
  const applicationsWithoutResume = await call("applications", {cookie: recruiter});
  assert.equal(applicationsWithoutResume.body.find(item => item.id === application).has_resume, false);
  assert.equal((await fetch(`http://127.0.0.1:${port}/api/students/me/resume`, {method:"PUT", headers:{"content-type":"application/pdf", cookie:student}, body:Buffer.from("%PDF-1.7\n%%EOF")})).status, 200);
  const download = await fetch(
    `http://127.0.0.1:${port}/api/students/${studentId}/resume`,
    { headers: { cookie: recruiter } },
  );
  assert.equal(download.status, 200);
  assert.match(await download.text(), /^%PDF-/);
  assert.equal(
    (
      await call("applications", {
        method: "POST",
        cookie: student,
        data: { drive_id: drive },
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await call(`applications/${application}`, {
        method: "PATCH",
        cookie: student,
        data: { status: "selected" },
      })
    ).status,
    403,
  );
  r = await call("auth/register", {
    method: "POST",
    data: {
      name: "Another recruiter",
      email: "another@example.test",
      password: "password1234",
      role: "recruiter",
    },
  });
  assert.equal(r.status, 202);
  const otherId = (await call("auth/accounts", { cookie: officer })).body.find(
    (x) => x.email === "another@example.test",
  ).id;
  await require("../src/db").db.run(
    "UPDATE account_access SET verified=1 WHERE user_id=$1",
    otherId,
  );

  assert.equal(
    (
      await call(`auth/accounts/${otherId}/approve`, {
        method: "PATCH",
        cookie: officer,
        data: {},
      })
    ).status,
    200,
  );
  r = await call("auth/login", {
    method: "POST",
    data: { email: "another@example.test", password: "password1234" },
  });
  const other = r.cookie;
  assert.equal(
    (
      await call(`applications/${application}`, {
        method: "PATCH",
        cookie: other,
        data: { status: "selected" },
      })
    ).status,
    403,
  );
  r = await call(`applications/${application}`, {
    method: "PATCH",
    cookie: recruiter,
    data: { status: "assessment", aptitude_score: 83, technical_score: 90 },
  });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  r = await call("interviews", {
    method: "POST",
    cookie: recruiter,
    data: {
      application_id: application,
      scheduled_at: "2099-02-01T10:00:00Z",
      location: "Online",
    },
  });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  assert.equal((await call("interviews", { cookie: student })).body.length, 1);
  r = await call(`applications/${application}`, {
    method: "PATCH",
    cookie: recruiter,
    data: { status: "selected", result_notes: "Offer accepted" },
  });
  assert.equal(r.status, 200);
  r = await call("offers", {
    method: "POST",
    cookie: recruiter,
    data: {
      application_id: application,
      job_title: "Engineer",
      compensation: "10 LPA",
      joining_date: "2030-08-01",
    },
  });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  const offerId = r.body.id;
  assert.equal((await call("offers", { cookie: student })).body.length, 0);
  assert.equal((await call("offers", { cookie: other })).body.length, 0);
  assert.equal(
    (
      await call(`offers/${offerId}/publish`, {
        method: "POST",
        cookie: other,
        data: {},
      })
    ).status,
    403,
  );
  let letter = await fetch(
    `http://127.0.0.1:${port}/api/offers/${offerId}/letter`,
    {
      method: "PUT",
      headers: { "content-type": "application/pdf", cookie: recruiter },
      body: Buffer.from("%PDF-1.7\n%%EOF"),
    },
  );
  assert.equal(letter.status, 200);
  assert.equal(
    (
      await fetch(`http://127.0.0.1:${port}/api/offers/${offerId}/letter`, {
        headers: { cookie: student },
      })
    ).status,
    404,
  );
  assert.equal(
    (
      await call(`offers/${offerId}/publish`, {
        method: "POST",
        cookie: recruiter,
        data: {},
      })
    ).status,
    200,
  );
  assert.equal(
    (await call("offers", { cookie: student })).body[0].status,
    "published",
  );
  letter = await fetch(
    `http://127.0.0.1:${port}/api/offers/${offerId}/letter`,
    { headers: { cookie: student } },
  );
  assert.equal(letter.status, 200);
  assert.match(await letter.text(), /^%PDF-/);
  assert.equal(
    (
      await fetch(`http://127.0.0.1:${port}/api/offers/${offerId}/letter`, {
        headers: { cookie: other },
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await call(`offers/${offerId}/withdraw`, {
        method: "POST",
        cookie: recruiter,
        data: {},
      })
    ).status,
    200,
  );
  assert.equal(
    (await call("offers", { cookie: student })).body[0].status,
    "withdrawn",
  );
  assert.equal(
    (await call("applications", { cookie: student })).body[0].status,
    "selected",
  );
  assert.ok(
    (await call("notifications", { cookie: student })).body.length >= 3,
  );
  const analytics = (await call("analytics", { cookie: officer })).body;
  assert.equal(analytics.placed, 1);
  assert.equal(analytics.students, 1);
  assert.equal((await call("analytics", { cookie: student })).status, 403);
  r = await call("auth/login", {
    method: "POST",
    data: { email: "student@example.test", password: "wrong-password" },
  });
  assert.equal(r.status, 401);
  r = await call("auth/login", {
    method: "POST",
    data: { email: "student@example.test", password: "replacement1234" },
  });
  assert.equal(
    (await call("applications", { cookie: r.cookie })).body[0].technical_score,
    90,
  );
  const newStudent = {
    name: "Created Student",
    email: "created-student@example.test",
    password: "password1234",
  };
  r = await call("auth/students", {
    method: "POST",
    cookie: officer,
    data: newStudent,
  });
  assert.equal(r.status, 201);
  assert.equal((await call("auth/login", {method:"POST", data:{email:newStudent.email,password:newStudent.password}})).status, 200);
  assert.equal(r.cookie, undefined);
  assert.ok(
    (await call("students", { cookie: officer })).body.some(
      (s) => s.email === newStudent.email,
    ),
  );
  assert.equal(
    (
      await call("auth/students", {
        method: "POST",
        cookie: officer,
        data: newStudent,
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await call("auth/students", {
        method: "POST",
        cookie: student,
        data: newStudent,
      })
    ).status,
    403,
  );
  const newOfficer = {
    name: "Created Officer",
    email: "created-officer@example.test",
    password: "password1234",
  };
  r = await call("auth/officers", {
    method: "POST",
    cookie: officer,
    data: newOfficer,
  });
  assert.equal(r.status, 201);
  assert.equal(r.body.user.role, "officer");
  assert.equal(r.cookie, undefined);
  assert.equal(
    (await call("auth/me", { cookie: officer })).body.user.role,
    "officer",
  );
  assert.equal(
    (
      await call("auth/officers", {
        method: "POST",
        cookie: recruiter,
        data: newOfficer,
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await call("auth/officers", {
        method: "POST",
        cookie: officer,
        data: newOfficer,
      })
    ).status,
    409,
  );
  const backupDir = path.join(dir, "backups");
  execFileSync(process.execPath, ["scripts/backup.js"], {
    cwd: path.join(__dirname, ".."),
    env: {
      ...process.env,
      DATA_DIR: dir,
      BACKUP_DIR: backupDir,
      OFFSITE_S3_URI: "s3://test-bucket/placementhub",
      AWS_CLI: path.join(__dirname, "fake-aws.js"),
      FAKE_BUCKET_DIR: path.join(dir, "bucket"),
    },
    stdio: "pipe",
  });
  const backupFile = path.join(backupDir, fs.readdirSync(backupDir)[0]);
  const restored = process.env.PGDATABASE + "_restored";
  execFileSync("createdb", [restored]);
  try {
    execFileSync(process.execPath, ["scripts/restore.js", backupFile], {
      env: { ...process.env, PGDATABASE: restored },
    });
    const query = (sql) =>
      execFileSync("psql", ["-XAt", "-d", restored, "-c", sql], {
        encoding: "utf8",
      }).trim();
    assert.equal(
      query(
        "SELECT count(*) FROM test_portal.resumes WHERE octet_length(content)>0",
      ),
      "1",
    );
    assert.equal(
      query("SELECT status FROM test_portal.applications"),
      "selected",
    );
  } finally {
    execFileSync("dropdb", [restored]);
  }

  assert.equal(
    fs.readdirSync(path.join(dir, "bucket", "test-bucket", "placementhub"))
      .length,
    1,
  );
  assert.equal(
    (await fetch(`http://127.0.0.1:${port}/_internal/health`)).status,
    403,
  );
  const health = await fetch(`http://127.0.0.1:${port}/_internal/health`, {
    headers: { "x-monitor-key": "a-long-secret-for-test-monitor" },
  });
  const healthBody = await health.json();
  assert.equal(healthBody.checks.scanner, true);
  assert.equal(healthBody.checks.offsiteBackup, true);
});
test("scanner fails closed when unavailable", async () => {
  const before = {
    socket: process.env.CLAMD_SOCKET,
    mode: process.env.NODE_ENV,
  };
  process.env.NODE_ENV = "production";
  process.env.CLAMD_SOCKET = path.join(
    os.tmpdir(),
    "missing-placement-clamd-socket",
  );
  try {
    await assert.rejects(
      require("../src/scanner").scan(Buffer.from("%PDF-1.7")),
      (e) => e.status === 503,
    );
  } finally {
    if (before.socket === undefined) delete process.env.CLAMD_SOCKET;
    else process.env.CLAMD_SOCKET = before.socket;
    if (before.mode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = before.mode;
  }
});
test("failed off-site verification retains the local snapshot and does not mark success", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "placement-backup-"));
  const backupDir = path.join(dir, "backups");
  assert.throws(() =>
    execFileSync(process.execPath, ["scripts/backup.js"], {
      cwd: path.join(__dirname, ".."),
      env: {
        ...process.env,
        DATA_DIR: dir,
        BACKUP_DIR: backupDir,
        OFFSITE_S3_URI: "s3://test-bucket/placementhub",
        AWS_CLI: path.join(__dirname, "fake-aws.js"),
        FAKE_BUCKET_DIR: path.join(dir, "bucket"),
        FAKE_S3_CORRUPT: "1",
      },
      stdio: "pipe",
    }),
  );
  assert.equal(
    fs.readdirSync(backupDir).filter((x) => x.endsWith(".dump")).length,
    1,
  );
  assert.equal(
    fs.existsSync(path.join(dir, "last-offsite-backup.json")),
    false,
  );
});

test("R2 backup uploads and verifies using the configured endpoint", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "placement-r2-"));
  const endpoint =
    "https://0123456789abcdef0123456789abcdef.r2.cloudflarestorage.com";
  try {
    execFileSync(process.execPath, ["scripts/backup.js"], {
      cwd: path.join(__dirname, ".."),
      env: {
        ...process.env,
        DATA_DIR: dir,
        BACKUP_DIR: path.join(dir, "backups"),
        OFFSITE_S3_URI: "s3://test-bucket/placementhub",
        R2_ENDPOINT: endpoint,
        AWS_CLI: path.join(__dirname, "fake-aws.js"),
        FAKE_BUCKET_DIR: path.join(dir, "bucket"),
        EXPECT_R2_ENDPOINT: endpoint,
      },
      stdio: "pipe",
    });
    const marker = JSON.parse(
      fs.readFileSync(path.join(dir, "last-offsite-backup.json"), "utf8"),
    );
    assert.ok(marker.object.startsWith("s3://test-bucket/placementhub/"));
    assert.equal(
      fs.readdirSync(path.join(dir, "bucket", "test-bucket", "placementhub"))
        .length,
      1,
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
