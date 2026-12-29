const http = require("node:http");
const crypto = require("node:crypto");
const { body, json, getUser } = require("./src/common");
const name = process.argv[2],
  port = Number(process.argv[3]);
const handler = require(`./src/${name}`);
if (name === "notification") require("./src/mailer").start();
function rawBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0,
      tooLarge = false;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) tooLarge = true;
      else chunks.push(chunk);
    });
    req.on("end", () =>
      tooLarge
        ? reject(
            Object.assign(new Error("PDF exceeds the 5 MB limit."), {
              status: 413,
            }),
          )
        : resolve(Buffer.concat(chunks)),
    );
    req.on("error", reject);
  });
}
http
  .createServer(async (req, res) => {
    try {
      const secret = req.headers["x-gateway-secret"];
      if (
        !secret ||
        !process.env.GATEWAY_SECRET ||
        secret.length !== process.env.GATEWAY_SECRET.length ||
        !crypto.timingSafeEqual(
          Buffer.from(secret),
          Buffer.from(process.env.GATEWAY_SECRET),
        )
      )
        return json(res, 403, { error: "Access denied." });
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/_internal/health" && req.method === "GET") {
        require("./src/db").db.prepare("SELECT 1").get();
        return json(res, 200, { ok: true });
      }
      const isResume =
          url.pathname === "/api/students/me/resume" && req.method === "PUT",
        isLetter =
          /^\/api\/offers\/\d+\/letter$/.test(url.pathname) &&
          req.method === "PUT";
      const user = getUser(req);
      if (
        (isResume && user?.role !== "student") ||
        (isLetter && !["officer", "recruiter"].includes(user?.role))
      )
        return json(res, 403, { error: "Access denied." });
      const data =
        isResume || isLetter
          ? await rawBody(req, 5 * 1024 * 1024)
          : ["POST", "PUT", "PATCH"].includes(req.method)
            ? await body(req)
            : {};
      await handler({ req, res, url, data, user });
    } catch (e) {
      if (e.code?.startsWith("SQLITE_CONSTRAINT") || (e.errcode & 255) === 19)
        return json(res, 409, {
          error: "This record already exists or conflicts with another record.",
        });
      if (!e.status) console.error(name, e);
      if (!res.headersSent)
        json(res, e.status || 500, {
          error: e.status ? e.message : "An unexpected server error occurred.",
        });
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`${name} service listening on ${port}`),
  );
