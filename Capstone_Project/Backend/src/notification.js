const { db, event } = require("./db");
const { json, fail, requireRole, id } = require("./common");
module.exports = async ({ req, res, url, user }) => {
  requireRole(user, "student", "officer", "recruiter");
  if (url.pathname === "/api/notifications" && req.method === "GET")
    return json(
      res,
      200,
      db
        .prepare(
          "SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 100",
        )
        .all(user.id),
    );
  const match = url.pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
  if (match && req.method === "PATCH") {
    const result = db
      .prepare(
        "UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?",
      )
      .run(id(match[1]), user.id);
    if (!result.changes) fail(404, "Notification not found.");
    event("notifications");
    return json(res, 200, { ok: true });
  }
  fail(404, "Endpoint not found.");
};
