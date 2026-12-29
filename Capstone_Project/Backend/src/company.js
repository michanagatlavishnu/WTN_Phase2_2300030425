const { db, event } = require("./db");
const { json, fail, requireRole, required, optional } = require("./common");
module.exports = async ({ req, res, url, data, user }) => {
  requireRole(user, "student", "officer", "recruiter");
  if (url.pathname === "/api/companies" && req.method === "GET")
    return json(
      res,
      200,
      await db.all(
        "SELECT c.*,u.name AS owner_name FROM companies c JOIN users u ON u.id=c.owner_id ORDER BY c.name",
      ),
    );
  if (url.pathname === "/api/companies" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const result = await db.one(
      "INSERT INTO companies(name,industry,website,description,owner_id) VALUES($1,$2,$3,$4,$5) RETURNING id",
      required(data.name, "Company name", 150),
      optional(data.industry, 120),
      optional(data.website, 500),
      optional(data.description, 2000),
      user.id,
    );
    await event("companies");
    return json(res, 201, { id: result.id });
  }
  fail(404, "Endpoint not found.");
};
