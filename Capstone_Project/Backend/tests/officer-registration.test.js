require("./database");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
process.env.DATA_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "placement-officer-test-"),
);
process.env.OFFICER_REGISTRATION_KEY = "test-only-officer-registration-key";
delete process.env.NODE_ENV;
const auth = require("../src/auth");
function response() {
  return {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    writeHead(code) {
      this.status = code;
    },
    end(data) {
      this.body = JSON.parse(data);
    },
  };
}
function register(data, user = null) {
  const res = response();
  return auth({
    req: { method: "POST" },
    res,
    url: { pathname: "/api/auth/register" },
    data,
    user,
  }).then(() => res);
}
function createAccount(kind, data, user) {
  const res = response();
  return auth({ req: { method: "POST" }, res, url: { pathname: `/api/auth/${kind}` }, data, user }).then(() => res);
}
test("officer registration requires the configured key or an existing officer", async () => {
  const student = await register({
    name: "Student",
    email: "student@example.test",
    password: "password1234",
    role: "student",
  });
  assert.equal(student.status, 200);
  const first = await register({
    name: "First",
    email: "first@example.test",
    password: "password1234",
    role: "officer",
    setup_key: process.env.OFFICER_REGISTRATION_KEY,
  });
  assert.equal(first.status, 200);
  const second = {
    name: "Second",
    email: "second@example.test",
    password: "password1234",
    role: "officer",
  };
  await assert.rejects(register(second), (e) => e.status === 403);
  await assert.rejects(
    register({ ...second, setup_key: "wrong" }),
    (e) => e.status === 403,
  );
  const added = await register({
    ...second,
    setup_key: process.env.OFFICER_REGISTRATION_KEY,
  });
  assert.equal(added.status, 200);
  assert.equal(added.body.user.role, "officer");
  const third = await register(
    {
      name: "Third",
      email: "third@example.test",
      password: "password1234",
      role: "officer",
    },
    { id: first.body.user.id, role: "officer" },
  );
  assert.equal(third.status, 201);
  const createdStudent = await createAccount("students", { name: "New Student", email: "newstudent@example.test", password: "password1234", role: "officer" }, { id: first.body.user.id, role: "officer" });
  assert.equal(createdStudent.status, 201);
  assert.equal(createdStudent.body.user.role, "student");
  const accountsResponse = response();
  await auth({ req: { method: "GET" }, res: accountsResponse, url: { pathname: "/api/auth/accounts" }, data: {}, user: { id: first.body.user.id, role: "officer" } });
  const localStudent = accountsResponse.body.find((account) => account.email === "newstudent@example.test");
  assert.equal(localStudent.verified, 0);
  assert.equal(localStudent.verification_required, false);
  assert.equal(localStudent.approval_required, false);
  await assert.rejects(createAccount("students", { name: "Denied", email: "denied@example.test", password: "password1234" }, { id: student.body.user.id, role: "student" }), (e) => e.status === 403);
  await assert.rejects(createAccount("officers", { name: "Denied", email: "denied@example.test", password: "password1234" }, null), (e) => e.status === 401);
});
