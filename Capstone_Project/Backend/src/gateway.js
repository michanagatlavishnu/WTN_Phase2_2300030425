const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { db } = require("./db");
const { getUser, json } = require("./common");
const { dataDir } = require("./db");
const { ping } = require("./scanner");
// Services listen on loopback ports; the browser talks only to the gateway.
const base = Number(process.env.SERVICE_PORT_BASE || 4301);
const ports = {
  auth: base,
  students: base + 1,
  companies: base + 2,
  drives: base + 3,
  eligibility: base + 4,
  applications: base + 5,
  interviews: base + 5,
  analytics: base + 5,
  offers: base + 5,
  notifications: base + 6,
};
const root = path.join(__dirname, "..", "..", "Frontend");
function probe(servicePort) {
  return new Promise((resolve) => {
    const r = http.get(
      {
        host: "127.0.0.1",
        port: servicePort,
        path: "/_internal/health",
        headers: { "x-gateway-secret": process.env.GATEWAY_SECRET },
        timeout: 3000,
      },
      (response) => {
        response.resume();
        resolve(response.statusCode === 200);
      },
    );
    r.on("error", () => resolve(false));
    r.on("timeout", () => r.destroy());
  });
}
async function readiness() {
  const checks = {};
  for (const [name, port] of Object.entries({
    auth: base,
    student: base + 1,
    company: base + 2,
    placement: base + 3,
    eligibility: base + 4,
    application: base + 5,
    notification: base + 6,
  }))
    checks[name] = await probe(port);
  checks.scanner =
    process.env.DISABLE_PDF_UPLOADS === "1" ||
    (process.env.CLAMD_SOCKET
      ? await ping()
      : process.env.NODE_ENV !== "production");
  try {
    checks.database =
      (await db.one("SELECT 1 AS ok FROM users LIMIT 1")) !== null;
    const row = await db.one(
      "SELECT COUNT(*) AS count,MIN(created_at) AS oldest FROM mail_queue WHERE expires_at IS NULL OR expires_at>$1",
      Date.now(),
    );
    checks.mailQueue =
      row.count < 100 && (!row.oldest || Date.now() - row.oldest < 3600000);
    const stat = fs.statfsSync(dataDir);
    checks.disk = Number(stat.bavail) * Number(stat.bsize) > 1024 * 1024 * 1024;
    if (process.env.OFFSITE_S3_URI) {
      const marker = await db.one(
        "SELECT verified_at > now()-interval '36 hours' AS fresh,object_uri FROM backup_status",
      );
      checks.offsiteBackup = Boolean(
        marker?.fresh &&
        marker.object_uri.startsWith(
          (process.env.OFFSITE_S3_URI || "").replace(/\/$/, "") + "/",
        ),
      );
    }
  } catch (e) {
    if (checks.database === undefined) checks.database = false;
    if (checks.mailQueue === undefined) checks.mailQueue = false;
    if (checks.disk === undefined) checks.disk = false;
    if (process.env.OFFSITE_S3_URI && checks.offsiteBackup === undefined) checks.offsiteBackup = false;
  }
  return { ok: Object.values(checks).every(Boolean), checks };
}
function start(port) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/healthz") {
      try {
        await db.one("SELECT 1 FROM users LIMIT 1");
        return json(res, 200, { ok: true });
      } catch {
        return json(res, 503, { ok: false });
      }
    }
    if (url.pathname === "/_internal/health") {
      const key = req.headers["x-monitor-key"];
      if (!process.env.MONITOR_KEY || key !== process.env.MONITOR_KEY)
        return json(res, 403, { error: "Access denied." });
      const status = await readiness();
      return json(res, status.ok ? 200 : 503, status);
    }
    if (
      url.pathname.startsWith("/api/") &&
      !["GET", "HEAD", "OPTIONS"].includes(req.method)
    ) {
      const origin = req.headers.origin;
      const allowed = process.env.PUBLIC_URL
        ? new URL(process.env.PUBLIC_URL).origin
        : null;
      if (
        origin &&
        (allowed
          ? origin !== allowed
          : origin !== `http://${req.headers.host}` &&
            origin !== `https://${req.headers.host}`)
      )
        return json(res, 403, {
          error: "Cross-origin requests are not allowed.",
        });
      const type = req.headers["content-type"] || "";
      const pdf =
        req.method === "PUT" &&
        (url.pathname === "/api/students/me/resume" ||
          /^\/api\/offers\/\d+\/letter$/.test(url.pathname));
      if (
        !(pdf && /^application\/pdf(?:\s*;|$)/i.test(type)) &&
        !/^application\/json(?:\s*;|$)/i.test(type)
      )
        return json(res, 415, { error: "Unsupported content type." });
    }
    if (url.pathname === "/api/events") {
      try {
        if (!(await getUser(req)))
          return json(res, 401, { error: "Please sign in." });
        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
        });
        res.write(": connected\n\n");
        let last = (await db.one("SELECT COALESCE(MAX(id),0) AS n FROM events"))
          .n;
        const timer = setInterval(async () => {
          try {
            const n = (
              await db.one("SELECT COALESCE(MAX(id),0) AS n FROM events")
            ).n;
            if (n > last) {
              last = n;
              res.write(`event: update\ndata: ${n}\n\n`);
            } else res.write(": ping\n\n");
          } catch {
            res.end();
          }
        }, 1500);
        req.on("close", () => clearInterval(timer));
      } catch {
        if (!res.headersSent)
          return json(res, 503, { error: "Database unavailable." });
        res.end();
      }
      return;
    }
    if (url.pathname.startsWith("/api/")) {
      const service = url.pathname.split("/")[2],
        target = ports[service];
      if (!target) return json(res, 404, { error: "Endpoint not found." });
      const proxy = http.request(
        {
          hostname: "127.0.0.1",
          port: target,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: `127.0.0.1:${target}`,
            "x-gateway-secret": process.env.GATEWAY_SECRET,
            "x-client-ip": req.socket.remoteAddress,
          },
        },
        (upstream) => {
          res.writeHead(upstream.statusCode, upstream.headers);
          upstream.pipe(res);
        },
      );
      proxy.on("error", () =>
        json(res, 503, { error: "Service is temporarily unavailable." }),
      );
      req.pipe(proxy);
      return;
    }
    const files = {
      "/": "index.html",
      "/student": "index.html",
      "/recruiter": "index.html",
      "/placement": "index.html",
      "/index.html": "index.html",
      "/styles.css": "styles.css",
      "/portal.css": "portal.css",
      "/landing.css": "landing.css",
      "/app.js": "app.js",
    };
    const file = files[url.pathname];
    if (!file) {
      res.writeHead(404);
      return res.end("Not found");
    }
    fs.readFile(path.join(root, file), (err, data) => {
      if (err) {
        res.writeHead(500);
        return res.end("Server error");
      }
      const ext = path.extname(file);
      res.writeHead(200, {
        "Content-Type": {
          ".html": "text/html; charset=utf-8",
          ".css": "text/css; charset=utf-8",
          ".js": "text/javascript; charset=utf-8",
        }[ext],
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy":
          "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' https://www.gstatic.com https://apis.google.com; connect-src 'self' https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com; frame-src https://*.firebaseapp.com https://accounts.google.com; base-uri 'none'; frame-ancestors 'none'",
      });
      res.end(data);
    });
  });
  const host = process.env.HOST || "127.0.0.1";
  if (host !== "127.0.0.1" && process.env.NODE_ENV !== "production") {
    throw new Error("External binding requires production mode.");
  }
  server.listen(port, host, () =>
    console.log(`PlacementHub gateway listening on ${host}:${port}`),
  );
  return server;
}
module.exports = { start };
