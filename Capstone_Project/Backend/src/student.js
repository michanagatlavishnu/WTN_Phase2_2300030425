const { db, event } = require("./db");
const { json, fail, requireRole, optional, number, id } = require("./common");
const scanner = require("./scanner");
module.exports = async ({ req, res, url, data, user }) => {
  if (url.pathname === "/api/students/me/resume" && req.method === "PUT") {
    requireRole(user, "student");
    if (
      !Buffer.isBuffer(data) ||
      data.length < 8 ||
      !data.subarray(0, 5).equals(Buffer.from("%PDF-"))
    )
      fail(400, "Upload a valid PDF file.");
    await scanner.scan(data);
    await db.run(
      "INSERT INTO resumes(student_id,content,updated_at) VALUES($1,$2,CURRENT_TIMESTAMP) ON CONFLICT(student_id) DO UPDATE SET content=excluded.content,updated_at=CURRENT_TIMESTAMP",
      user.id,
      data,
    );
    await event("students");
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/api/students/me/resume" && req.method === "DELETE") {
    requireRole(user, "student");
    await db.run("DELETE FROM resumes WHERE student_id=$1", user.id);
    await event("students");
    return json(res, 200, { ok: true });
  }
  const resumeMatch = url.pathname.match(/^\/api\/students\/(\d+)\/resume$/);
  if (resumeMatch && req.method === "GET") {
    requireRole(user, "student", "officer", "recruiter");
    const studentId = id(resumeMatch[1]);
    if (user.role === "student" && user.id !== studentId)
      fail(403, "Access denied.");
    if (
      user.role === "recruiter" &&
      !(await db.one(
        "SELECT 1 FROM applications a JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id WHERE a.student_id=$1 AND c.owner_id=$2",
        studentId,
        user.id,
      ))
    )
      fail(403, "Access denied.");
    const resume = await db.one(
      "SELECT content FROM resumes WHERE student_id=$1",
      studentId,
    );
    if (!resume) fail(404, "There’s no PDF on file. Check the student’s resume link instead.");
    res.writeHead(200, {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="resume.pdf"',
      "Content-Length": resume.content.length,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    });
    return res.end(resume.content);
  }
  if (url.pathname === "/api/students/me") {
    requireRole(user, "student");
    if (req.method === "GET")
      return json(
        res,
        200,
        await db.one(
          "SELECT u.name,u.email,s.*,EXISTS(SELECT 1 FROM resumes r WHERE r.student_id=s.user_id) AS has_resume FROM students s JOIN users u ON u.id=s.user_id WHERE s.user_id=$1",
          user.id,
        ),
      );
    if (req.method === "PUT") {
      const grad = number(
          data.graduation_year,
          "Graduation year",
          1950,
          2100,
          true,
        ),
        cgpa = number(data.cgpa, "CGPA", 0, 10, true),
        backlogs = number(data.backlogs, "Backlogs", 0, 100);
      if (
        (grad !== null && !Number.isInteger(grad)) ||
        !Number.isInteger(backlogs)
      )
        fail(400, "Graduation year and backlogs must be whole numbers.");
      await db.run(
        "UPDATE students SET roll_number=$1,department=$2,graduation_year=$3,cgpa=$4,backlogs=$5,phone=$6,skills=$7,resume_url=$8 WHERE user_id=$9",
        optional(data.roll_number, 80),
        optional(data.department, 120),
        grad,
        cgpa,
        backlogs,
        optional(data.phone, 40),
        optional(data.skills, 1000),
        optional(data.resume_url, 1000),
        user.id,
      );
      await event("students");
      return json(res, 200, { ok: true });
    }
  }
  if (url.pathname === "/api/students" && req.method === "GET") {
    requireRole(user, "officer");
    return json(
      res,
      200,
      await db.all(
        "SELECT u.id,u.name,u.email,s.roll_number,s.department,s.graduation_year,s.cgpa,s.backlogs FROM students s JOIN users u ON u.id=s.user_id ORDER BY u.name",
      ),
    );
  }
  fail(404, "Endpoint not found.");
};
