const { db, event } = require("./db");
const {
  json,
  fail,
  requireRole,
  required,
  optional,
  number,
  id,
  validDate,
} = require("./common");
module.exports = async ({ req, res, url, data, user }) => {
  requireRole(user, "student", "officer", "recruiter");
  if (url.pathname === "/api/drives" && req.method === "GET")
    return json(
      res,
      200,
      db
        .prepare(
          "SELECT d.*,c.name AS company_name FROM drives d JOIN companies c ON c.id=d.company_id ORDER BY d.created_at DESC,d.id DESC",
        )
        .all(),
    );
  if (url.pathname === "/api/drives" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const company = db
      .prepare("SELECT * FROM companies WHERE id=?")
      .get(id(data.company_id));
    if (!company) fail(404, "Company not found.");
    if (user.role === "recruiter" && company.owner_id !== user.id)
      fail(403, "You can create drives only for your company.");
    const deadline = validDate(data.deadline, "Deadline");
    if (Date.parse(deadline) <= Date.now())
      fail(400, "Deadline must be in the future.");
    const grad = number(
        data.graduation_year,
        "Graduation year",
        1950,
        2100,
        true,
      ),
      backlogs = number(data.max_backlogs, "Maximum backlogs", 0, 100);
    if (
      (grad !== null && !Number.isInteger(grad)) ||
      !Number.isInteger(backlogs)
    )
      fail(400, "Graduation year and backlogs must be whole numbers.");
    const result = db
      .prepare(
        "INSERT INTO drives(company_id,title,description,location,job_type,package,deadline,min_cgpa,allowed_departments,max_backlogs,graduation_year,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
      )
      .run(
        company.id,
        required(data.title, "Job title", 150),
        optional(data.description, 3000),
        optional(data.location, 150),
        required(data.job_type, "Job type", 50),
        optional(data.package, 100),
        deadline,
        number(data.min_cgpa, "Minimum CGPA", 0, 10),
        optional(data.allowed_departments, 500),
        backlogs,
        grad,
        user.id,
      );
    event("drives");
    return json(res, 201, { id: result.lastInsertRowid });
  }
  const match = url.pathname.match(/^\/api\/drives\/(\d+)\/status$/);
  if (match && req.method === "PATCH") {
    requireRole(user, "officer", "recruiter");
    const drive = db
      .prepare(
        "SELECT d.*,c.owner_id FROM drives d JOIN companies c ON c.id=d.company_id WHERE d.id=?",
      )
      .get(id(match[1]));
    if (!drive) fail(404, "Drive not found.");
    if (user.role === "recruiter" && drive.owner_id !== user.id)
      fail(403, "You do not manage this drive.");
    if (!["open", "closed"].includes(data.status)) fail(400, "Invalid status.");
    db.prepare("UPDATE drives SET status=? WHERE id=?").run(
      data.status,
      drive.id,
    );
    event("drives");
    return json(res, 200, { ok: true });
  }
  fail(404, "Endpoint not found.");
};
