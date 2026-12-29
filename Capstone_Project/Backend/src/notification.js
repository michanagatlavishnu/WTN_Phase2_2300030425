const { db, event } = require("./db");
const { json, fail, requireRole, id } = require("./common");
module.exports = async ({ req, res, url, user }) => {
  requireRole(user, "student", "officer", "recruiter");
  if (url.pathname === "/api/notifications" && req.method === "GET")
    return json(
      res,
      200,
      await db.all(
        "SELECT * FROM notifications WHERE user_id=$1 ORDER BY id DESC LIMIT 100",
        user.id,
      ),
    );
  const match = url.pathname.match(/^\/api\/notifications\/(\d+)\/read$/);
  if (match && req.method === "PATCH") {
    const result = await db.run(
      "UPDATE notifications SET read_at=CURRENT_TIMESTAMP WHERE id=$1 AND user_id=$2",
      id(match[1]),
      user.id,
    );
    if (!result.rowCount) fail(404, "Notification not found.");
    await event("notifications");
    return json(res, 200, { ok: true });
  }
  fail(404, "Endpoint not found.");
};
