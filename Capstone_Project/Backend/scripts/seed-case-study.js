// Creates fictional accounts only in a new, explicitly chosen data directory.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
if (!process.env.DATA_DIR) {
  console.error("Set DATA_DIR to a new, empty directory for the case study.");
  process.exit(1);
}
const dbPath = path.join(
  path.resolve(process.env.DATA_DIR),
  "placement.sqlite",
);
if (fs.existsSync(dbPath)) {
  console.error(
    "The database already exists. Choose a new directory; existing data will not be changed.",
  );
  process.exit(1);
}
const { db } = require("../src/db");
function passwordHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}
try {
  db.exec("BEGIN IMMEDIATE");
  const pass = passwordHash("DemoPlacement2026!");
  const user = db.prepare(
    "INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)",
  );
  const officer = user.run(
    "Demo Officer",
    "officer@example.test",
    pass,
    "officer",
  ).lastInsertRowid;
  const recruiter = user.run(
    "Demo Recruiter",
    "recruiter@example.test",
    pass,
    "recruiter",
  ).lastInsertRowid;
  const eligible = user.run(
    "Demo Eligible Student",
    "eligible@example.test",
    pass,
    "student",
  ).lastInsertRowid;
  const ineligible = user.run(
    "Demo Ineligible Student",
    "ineligible@example.test",
    pass,
    "student",
  ).lastInsertRowid;
  const student = db.prepare(
    "INSERT INTO students(user_id,roll_number,department,graduation_year,cgpa,backlogs) VALUES(?,?,?,?,?,0)",
  );
  student.run(eligible, "DEMO-01", "Computer Science", 2030, 8.2);
  student.run(ineligible, "DEMO-02", "Computer Science", 2030, 6.5);
  const company = db
    .prepare(
      "INSERT INTO companies(name,industry,description,owner_id) VALUES(?,?,?,?)",
    )
    .run(
      "Example Campus Technologies",
      "Technology",
      "Fictional company for the case study.",
      recruiter,
    ).lastInsertRowid;
  const deadline = new Date(Date.now() + 30 * 86400000).toISOString();
  db.prepare(
    "INSERT INTO drives(company_id,title,description,location,job_type,deadline,min_cgpa,allowed_departments,max_backlogs,graduation_year,created_by) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
  ).run(
    company,
    "Graduate Software Engineer",
    "Fictional drive for the 7.0 CGPA case study.",
    "Campus",
    "Full-time",
    deadline,
    7,
    "Computer Science",
    0,
    2030,
    officer,
  );
  db.exec("COMMIT");
  console.log("Created a separate fictional case-study database.");
  console.log(
    "Accounts: officer@example.test, recruiter@example.test, eligible@example.test, ineligible@example.test",
  );
  console.log("Password for each fictional account: DemoPlacement2026!");
  console.log("Run the app with the same DATA_DIR in local development mode.");
} catch (e) {
  db.exec("ROLLBACK");
  console.error(e.message);
  process.exitCode = 1;
} finally {
  db.close();
}
