require("./database");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

process.env.DATA_DIR = fs.mkdtempSync(
  path.join(os.tmpdir(), "placement-eligibility-"),
);
const { db } = require("../src/db");
const eligibility = require("../src/eligibility");

test("a 7.0-CGPA drive only requires the configured criteria", () => {
  const drive = {
    min_cgpa: 7,
    allowed_departments: "",
    graduation_year: null,
    max_backlogs: 0,
    status: "open",
    deadline: "2099-01-01T00:00:00.000Z",
  };
  const student = {
    cgpa: 7,
    department: "",
    graduation_year: null,
    backlogs: 0,
  };
  assert.equal(eligibility.check(drive, student).eligible, true);
  assert.equal(
    eligibility.check(drive, { ...student, cgpa: 6.99 }).eligible,
    false,
  );
  assert.equal(
    eligibility.check(drive, { ...student, cgpa: null }).eligible,
    false,
  );
  assert.equal(
    eligibility.check(
      { ...drive, allowed_departments: "Computer Science" },
      student,
    ).eligible,
    false,
  );
  assert.equal(
    eligibility.check({ ...drive, graduation_year: 2030 }, student).eligible,
    false,
  );
  assert.equal(
    eligibility.check({ ...drive, status: "closed" }, student).eligible,
    false,
  );
});

test("only officers can view the eligible student list, with application status", async () => {
  await db.run(
    "INSERT INTO users(id,name,email,password_hash,role) VALUES (1,'Officer','officer@example.test','test','officer'),(2,'Eligible','eligible@example.test','test','student'),(3,'Ineligible','ineligible@example.test','test','student'),(4,'Recruiter','recruiter@example.test','test','recruiter')",
  );
  await db.run(
    "INSERT INTO students(user_id,cgpa,backlogs) VALUES(2,7,0),(3,6.99,0)",
  );
  await db.run("INSERT INTO companies(id,name,owner_id) VALUES(1,'Company',4)");
  await db.run(
    "INSERT INTO drives(id,company_id,title,job_type,deadline,min_cgpa,created_by) VALUES(1,1,'Engineer','Full-time','2099-01-01T00:00:00Z',7,4)",
  );
  await db.run(
    "INSERT INTO applications(drive_id,student_id,status) VALUES(1,2,'assessment')",
  );
  let code, result;
  const response = {
    writeHead(status) {
      code = status;
    },
    end(body) {
      result = JSON.parse(body);
    },
  };
  const request = {
    req: { method: "GET" },
    res: response,
    url: { pathname: "/api/eligibility/1/students" },
  };
  await eligibility({ ...request, user: { id: 1, role: "officer" } });
  assert.equal(code, 200);
  assert.deepEqual(
    result.students.map((s) => s.id),
    [2],
  );
  assert.equal(result.students[0].application_status, "assessment");
  await assert.rejects(
    eligibility({ ...request, user: { id: 4, role: "recruiter" } }),
    (e) => e.status === 403,
  );
  await assert.rejects(
    eligibility({ ...request, user: { id: 2, role: "student" } }),
    (e) => e.status === 403,
  );
});

test("eligibility explains a department mismatch and a missed deadline", () => {
  const drive = {
    allowed_departments: "Math, Physics",
    status: "open",
    deadline: "2000-01-01T00:00:00Z",
    max_backlogs: 0,
  };
  const result = eligibility.check(drive, {
    department: "History",
    backlogs: 0,
  });
  assert.deepEqual(result.reasons, [
    "Eligible departments: Math, Physics.",
    "The application deadline has passed.",
  ]);
});
