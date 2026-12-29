const crypto = require("node:crypto");
if (
  process.env.NODE_ENV === "production" ||
  process.env.DATABASE_URL ||
  !process.env.PG_SCHEMA?.startsWith("demo_") ||
  !/^(localhost$|127\.0\.0\.1$|\/)/.test(process.env.PGHOST || "localhost")
)
  throw Error("Use a separate local demo_ schema with DATABASE_URL unset");
const { db } = require("../src/db");
function passwordHash(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`;
}
async function seed() {
  await db.migrate();
  await db.transaction(async () => {
    await db.run("LOCK TABLE users IN EXCLUSIVE MODE");
    if (await db.one("SELECT 1 FROM users LIMIT 1"))
      throw Error("Use an empty demo schema");
    const pass = passwordHash("DemoPlacement2026!");
    const user =
      "INSERT INTO users(name,email,password_hash,role) VALUES($1,$2,$3,$4) RETURNING id";
    const officer = (
      await db.one(
        user,
        "Demo Officer",
        "officer@example.test",
        pass,
        "officer",
      )
    ).id;
    const recruiter = (
      await db.one(
        user,
        "Demo Recruiter",
        "recruiter@example.test",
        pass,
        "recruiter",
      )
    ).id;
    const eligible = (
      await db.one(
        user,
        "Demo Eligible Student",
        "eligible@example.test",
        pass,
        "student",
      )
    ).id;
    const ineligible = (
      await db.one(
        user,
        "Demo Ineligible Student",
        "ineligible@example.test",
        pass,
        "student",
      )
    ).id;
    const student =
      "INSERT INTO students(user_id,roll_number,department,graduation_year,cgpa,backlogs) VALUES($1,$2,$3,$4,$5,0)";
    await db.run(student, eligible, "DEMO-01", "Computer Science", 2030, 8.2);
    await db.run(student, ineligible, "DEMO-02", "Computer Science", 2030, 6.5);
    const company = (
      await db.one(
        "INSERT INTO companies(name,industry,description,owner_id) VALUES($1,$2,$3,$4) RETURNING id",

        "Example Campus Technologies",
        "Technology",
        "Fictional company for the case study.",
        recruiter,
      )
    ).id;
    const deadline = new Date(Date.now() + 30 * 86400000).toISOString();
    await db.run(
      "INSERT INTO drives(company_id,title,description,location,job_type,deadline,min_cgpa,allowed_departments,max_backlogs,graduation_year,created_by) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",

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
  });
  console.log("Case study created.");
}
seed().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
