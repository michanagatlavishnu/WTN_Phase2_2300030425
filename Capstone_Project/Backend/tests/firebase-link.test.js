require("./database");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
process.env.DATA_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "placement-firebase-"),
);
delete process.env.NODE_ENV;
const firebaseModule = require.resolve("../src/firebase-auth");
require.cache[firebaseModule] = {
  id: firebaseModule,
  filename: firebaseModule,
  loaded: true,
  exports: {
    verifyFirebaseToken: async (token) => {
      if (token === "valid")
        return { uid: "firebase-one", email: "student@example.test" };
      if (token === "other")
        return { uid: "firebase-two", email: "other@example.test" };
      throw Object.assign(new Error("Invalid token"), { status: 401 });
    },
  },
};
const { db } = require("../src/db");
const auth = require("../src/auth");
function response() {
  return {
    setHeader() {},
    writeHead(code) {
      this.status = code;
    },
    end(body) {
      this.body = JSON.parse(body);
    },
  };
}
async function request(endpoint, token, user = null) {
  const res = response();
  await auth({
    req: { method: "POST" },
    res,
    url: { pathname: `/api/auth/firebase/${endpoint}` },
    data: { idToken: token },
    user,
  });
  return res;
}
test("Firebase sign-in requires an explicitly linked verified identity", async () => {
  await db.run(
    "INSERT INTO users(id,name,email,password_hash,role) VALUES(1,'Student','student@example.test','test','student'),(2,'Other','other@example.test','test','student')",
  );
  const student = {
    id: 1,
    name: "Student",
    email: "student@example.test",
    role: "student",
  };
  await assert.rejects(request("login", "valid"), (e) => e.status === 403);
  await assert.rejects(request("link", "valid"), (e) => e.status === 401);
  await assert.rejects(
    request("link", "other", student),
    (e) => e.status === 403,
  );
  assert.equal((await request("link", "valid", student)).status, 200);
  const result = await request("login", "valid");
  assert.equal(result.status, 200);
  assert.equal(result.body.user.role, "student");
  await assert.rejects(
    request("link", "valid", {
      id: 2,
      email: "student@example.test",
      role: "student",
    }),
    (e) => e.status === 409,
  );
});
