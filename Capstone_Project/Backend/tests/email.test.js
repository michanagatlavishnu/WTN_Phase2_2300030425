const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createEmailSender, emailConfigured } = require("../src/email");

test("email API sends the queued message through HTTPS", async () => {
  let request;
  const sender = createEmailSender({ RESEND_API_KEY: "test-key", EMAIL_FROM: "sender@example.test" }, async (url, options) => {
    request = { url, options };
    return { ok: true };
  });
  await sender({ to: "student@example.test", subject: "Update", text: "Your application changed.", idempotencyKey: "placement-1-2" });
  assert.equal(request.url, "https://api.resend.com/emails");
  assert.equal(request.options.headers.Authorization, "Bearer test-key");
  assert.deepEqual(JSON.parse(request.options.body).to, ["student@example.test"]);
  assert.equal(request.options.headers["Idempotency-Key"], "placement-1-2");
});

test("provider errors are surfaced for the queue to retry", async () => {
  const sender = createEmailSender({ RESEND_API_KEY: "test-key", EMAIL_FROM: "sender@example.test" }, async () => ({ ok: false, status: 429 }));
  await assert.rejects(sender({ to: "student@example.test", subject: "Update", text: "Text" }), (error) => error.code === "HTTP_429");
  assert.equal(emailConfigured({ RESEND_API_KEY: "key" }), false);
  assert.equal(emailConfigured({ RESEND_API_KEY: "key", EMAIL_FROM: "sender@example.test" }), true);
});
