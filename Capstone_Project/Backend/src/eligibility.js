const { db } = require("./db");
const { json, fail, requireRole, id } = require("./common");

// Keep the rules in one place so browsing and submitting an application
// produce the same result. Each failed rule contributes a student-facing reason.
function check(drive, student) {
  const reasons = [];
  if (!student) reasons.push("Complete your student profile.");
  else {
    if (drive.min_cgpa > 0 && student.cgpa == null)
      reasons.push("Add your CGPA to your profile.");
    else if (student.cgpa != null && student.cgpa < drive.min_cgpa)
      reasons.push(`Minimum CGPA is ${drive.min_cgpa}.`);
    if (student.backlogs > drive.max_backlogs)
      reasons.push(`Maximum backlogs allowed: ${drive.max_backlogs}.`);
    if (
      drive.graduation_year &&
      student.graduation_year !== drive.graduation_year
    )
      reasons.push(
        student.graduation_year
          ? `Graduation year must be ${drive.graduation_year}.`
          : "Add your graduation year to your profile.",
      );
    // An empty department list means the drive is open to every department.
    const departments = drive.allowed_departments
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    if (departments.length && !student.department?.trim())
      reasons.push("Add your department to your profile.");
    else if (
      departments.length &&
      !departments.includes(student.department.trim().toLowerCase())
    )
      reasons.push("Your department is not eligible.");
  }
  if (drive.status !== "open" || Date.parse(drive.deadline) <= Date.now())
    reasons.push("This drive is closed.");
  return { eligible: reasons.length === 0, reasons };
}
module.exports = async ({ req, res, url, user }) => {
  const list = url.pathname.match(/^\/api\/eligibility\/(\d+)\/students$/);
  if (req.method === "GET" && list) {
    requireRole(user, "officer");
    const drive = db
      .prepare("SELECT * FROM drives WHERE id=?")
      .get(id(list[1]));
    if (!drive) fail(404, "Drive not found.");
    const students = db
      .prepare(
        "SELECT u.id,u.name,u.email,s.roll_number,s.department,s.graduation_year,s.cgpa,s.backlogs,a.status AS application_status FROM students s JOIN users u ON u.id=s.user_id LEFT JOIN applications a ON a.student_id=s.user_id AND a.drive_id=? ORDER BY u.name",
      )
      .all(drive.id);
    return json(res, 200, {
      students: students.filter((student) => check(drive, student).eligible),
      criteria: {
        min_cgpa: drive.min_cgpa,
        allowed_departments: drive.allowed_departments,
        max_backlogs: drive.max_backlogs,
        graduation_year: drive.graduation_year,
      },
    });
  }
  requireRole(user, "student");
  const match = url.pathname.match(/^\/api\/eligibility\/(\d+)$/);
  if (req.method === "GET" && match) {
    const drive = db
      .prepare("SELECT * FROM drives WHERE id=?")
      .get(id(match[1]));
    if (!drive) fail(404, "Drive not found.");
    return json(
      res,
      200,
      check(
        drive,
        db.prepare("SELECT * FROM students WHERE user_id=?").get(user.id),
      ),
    );
  }
  fail(404, "Endpoint not found.");
};
module.exports.check = check;
