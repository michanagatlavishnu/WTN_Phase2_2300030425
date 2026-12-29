const { db, event, notify } = require("./db");
const {
  json,
  fail,
  requireRole,
  required,
  number,
  id,
  optional,
  validDate,
} = require("./common");
const { check } = require("./eligibility");
const scanner = require("./scanner");
const query = `SELECT a.*,u.name AS student_name,u.email AS student_email,s.department,s.cgpa,d.title AS drive_title,d.company_id,c.name AS company_name,c.owner_id FROM applications a JOIN users u ON u.id=a.student_id JOIN students s ON s.user_id=u.id JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id`;
const offerQuery = `SELECT o.id,o.application_id,o.job_title,o.compensation,o.joining_date,o.details,o.status,o.created_at,o.updated_at,(o.letter IS NOT NULL) AS has_letter,a.student_id,a.status AS application_status,u.name AS student_name,d.title AS drive_title,c.name AS company_name,c.owner_id FROM offers o JOIN applications a ON a.id=o.application_id JOIN users u ON u.id=a.student_id JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id`;
function offerAccess(offer, user) {
  if (!offer) fail(404, "Offer not found.");
  if (
    user.role === "student" &&
    (offer.student_id !== user.id || offer.status === "draft")
  )
    fail(404, "Offer not found.");
  if (user.role === "recruiter" && offer.owner_id !== user.id)
    fail(403, "Access denied.");
}
function offerDate(value) {
  const date = optional(value, 10);
  if (
    date &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date)
  )
    fail(400, "Enter a valid joining date.");
  return date;
}
function accessible(app, user) {
  if (!app) fail(404, "Application not found.");
  if (user.role === "student" && app.student_id !== user.id)
    fail(403, "Access denied.");
  if (user.role === "recruiter" && app.owner_id !== user.id)
    fail(403, "Access denied.");
}
module.exports = async ({ req, res, url, data, user }) => {
  requireRole(user, "student", "officer", "recruiter");
  if (url.pathname === "/api/offers" && req.method === "GET") {
    let where = "",
      args = [];
    if (user.role === "student") {
      where = " WHERE a.student_id=? AND o.status!='draft'";
      args = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=?";
      args = [user.id];
    }
    return json(
      res,
      200,
      db.prepare(offerQuery + where + " ORDER BY o.id DESC").all(...args),
    );
  }
  if (url.pathname === "/api/offers" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const app = db
      .prepare(query + " WHERE a.id=?")
      .get(id(data.application_id));
    accessible(app, user);
    if (app.status !== "selected")
      fail(400, "Only selected applications can receive an offer.");
    const title = required(data.job_title, "Job title", 150),
      comp = optional(data.compensation, 150),
      joining = offerDate(data.joining_date),
      details = optional(data.details, 3000);
    if (joining && !/^\d{4}-\d{2}-\d{2}$/.test(joining))
      fail(400, "Enter a valid joining date.");
    if (db.prepare("SELECT 1 FROM offers WHERE application_id=?").get(app.id))
      fail(409, "An offer already exists for this application.");
    const result = db
      .prepare(
        "INSERT INTO offers(application_id,job_title,compensation,joining_date,details) VALUES(?,?,?,?,?)",
      )
      .run(app.id, title, comp, joining, details);
    event("offers");
    return json(res, 201, { id: result.lastInsertRowid });
  }
  const offerMatch = url.pathname.match(
    /^\/api\/offers\/(\d+)(?:\/(letter|publish|withdraw))?$/,
  );
  if (offerMatch) {
    const offer = db
      .prepare(offerQuery + " WHERE o.id=?")
      .get(id(offerMatch[1]));
    offerAccess(offer, user);
    const operation = offerMatch[2];
    if (operation === "letter" && req.method === "GET") {
      const row = db
        .prepare("SELECT letter FROM offers WHERE id=?")
        .get(offer.id);
      if (!row.letter) fail(404, "Offer letter not found.");
      res.writeHead(200, {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="offer-letter.pdf"',
        "Content-Length": row.letter.length,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      });
      return res.end(row.letter);
    }
    requireRole(user, "officer", "recruiter");
    if (operation === "letter" && req.method === "PUT") {
      if (offer.status !== "draft")
        fail(400, "Only draft offer letters can be changed.");
      if (
        !Buffer.isBuffer(data) ||
        data.length < 8 ||
        !data.subarray(0, 5).equals(Buffer.from("%PDF-"))
      )
        fail(400, "Upload a valid PDF file.");
      await scanner.scan(data);
      db.prepare(
        "UPDATE offers SET letter=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(data, offer.id);
      event("offers");
      return json(res, 200, { ok: true });
    }
    if (!operation && req.method === "PATCH") {
      if (offer.status !== "draft")
        fail(400, "Only draft offers can be edited.");
      const title = required(data.job_title, "Job title", 150),
        comp = optional(data.compensation, 150),
        joining = offerDate(data.joining_date),
        details = optional(data.details, 3000);
      if (joining && !/^\d{4}-\d{2}-\d{2}$/.test(joining))
        fail(400, "Enter a valid joining date.");
      db.prepare(
        "UPDATE offers SET job_title=?,compensation=?,joining_date=?,details=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(title, comp, joining, details, offer.id);
      event("offers");
      return json(res, 200, { ok: true });
    }
    if (
      (operation === "publish" || operation === "withdraw") &&
      req.method === "POST"
    ) {
      if (
        operation === "publish" &&
        (offer.status !== "draft" || offer.application_status !== "selected")
      )
        fail(400, "Only a draft for a selected application can be published.");
      if (operation === "withdraw" && offer.status !== "published")
        fail(400, "Only published offers can be withdrawn.");
      db.exec("BEGIN IMMEDIATE");
      try {
        db.prepare(
          "UPDATE offers SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        ).run(operation === "publish" ? "published" : "withdrawn", offer.id);
        notify(
          offer.student_id,
          `Your ${offer.company_name} placement offer has been ${operation === "publish" ? "published" : "withdrawn"}.`,
        );
        event("offers");
        db.exec("COMMIT");
        return json(res, 200, { ok: true });
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    }
  }
  if (url.pathname === "/api/applications" && req.method === "GET") {
    let where = "",
      params = [];
    if (user.role === "student") {
      where = " WHERE a.student_id=?";
      params = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=?";
      params = [user.id];
    }
    return json(
      res,
      200,
      db.prepare(query + where + " ORDER BY a.id DESC").all(...params),
    );
  }
  if (url.pathname === "/api/applications" && req.method === "POST") {
    requireRole(user, "student");
    const driveId = id(data.drive_id);
    db.exec("BEGIN IMMEDIATE");
    try {
      const drive = db
        .prepare(
          "SELECT d.*,c.name AS company_name,c.owner_id FROM drives d JOIN companies c ON c.id=d.company_id WHERE d.id=?",
        )
        .get(driveId);
      if (!drive) fail(404, "Drive not found.");
      const result = check(
        drive,
        db.prepare("SELECT * FROM students WHERE user_id=?").get(user.id),
      );
      if (!result.eligible) fail(400, result.reasons.join(" "));
      if (
        db
          .prepare(
            "SELECT 1 FROM applications WHERE drive_id=? AND student_id=?",
          )
          .get(driveId, user.id)
      )
        fail(409, "You have already applied to this drive.");
      const created = db
        .prepare("INSERT INTO applications(drive_id,student_id) VALUES(?,?)")
        .run(driveId, user.id);
      notify(drive.owner_id, `${user.name} applied for ${drive.title}.`);
      notify(
        user.id,
        `Your application for ${drive.title} at ${drive.company_name} was submitted.`,
      );
      event("applications");
      db.exec("COMMIT");
      return json(res, 201, { id: created.lastInsertRowid });
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  const match = url.pathname.match(/^\/api\/applications\/(\d+)$/);
  if (match && req.method === "PATCH") {
    requireRole(user, "officer", "recruiter");
    const app = db.prepare(query + " WHERE a.id=?").get(id(match[1]));
    accessible(app, user);
    const status = data.status ?? app.status;
    if (
      !["applied", "assessment", "interview", "selected", "rejected"].includes(
        status,
      )
    )
      fail(400, "Invalid application status.");
    const aptitude =
        data.aptitude_score === undefined
          ? app.aptitude_score
          : number(data.aptitude_score, "Aptitude score", 0, 100, true),
      technical =
        data.technical_score === undefined
          ? app.technical_score
          : number(data.technical_score, "Technical score", 0, 100, true),
      notes =
        data.result_notes === undefined
          ? app.result_notes
          : optional(data.result_notes, 2000);
    db.exec("BEGIN IMMEDIATE");
    try {
      db.prepare(
        "UPDATE applications SET status=?,aptitude_score=?,technical_score=?,result_notes=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(status, aptitude, technical, notes, app.id);
      notify(
        app.student_id,
        `Your ${app.company_name} application was updated: ${status}.`,
      );
      event("applications");
      db.exec("COMMIT");
      return json(res, 200, { ok: true });
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  if (url.pathname === "/api/interviews" && req.method === "GET") {
    let where = "",
      params = [];
    if (user.role === "student") {
      where = " WHERE a.student_id=?";
      params = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=?";
      params = [user.id];
    }
    return json(
      res,
      200,
      db
        .prepare(
          `SELECT i.*,u.name AS student_name,d.title AS drive_title,c.name AS company_name FROM interviews i JOIN applications a ON a.id=i.application_id JOIN users u ON u.id=a.student_id JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id ${where} ORDER BY i.scheduled_at`,
        )
        .all(...params),
    );
  }
  if (url.pathname === "/api/interviews" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const app = db
      .prepare(query + " WHERE a.id=?")
      .get(id(data.application_id));
    accessible(app, user);
    const when = validDate(data.scheduled_at, "Interview date"),
      location = optional(data.location, 300);
    if (!location) fail(400, "Interview location or meeting link is required.");
    if (Date.parse(when) <= Date.now())
      fail(400, "Interview must be scheduled in the future.");
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = db
        .prepare(
          "INSERT INTO interviews(application_id,scheduled_at,location,notes) VALUES(?,?,?,?)",
        )
        .run(app.id, when, location, optional(data.notes, 2000));
      db.prepare(
        "UPDATE applications SET status='interview',updated_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(app.id);
      notify(
        app.student_id,
        `An interview for ${app.drive_title} at ${app.company_name} is scheduled for ${when}.`,
      );
      event("interviews");
      db.exec("COMMIT");
      return json(res, 201, { id: result.lastInsertRowid });
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  }
  if (url.pathname === "/api/analytics" && req.method === "GET") {
    requireRole(user, "officer");
    return json(res, 200, {
      students: db.prepare("SELECT COUNT(*) AS n FROM students").get().n,
      companies: db.prepare("SELECT COUNT(*) AS n FROM companies").get().n,
      drives: db.prepare("SELECT COUNT(*) AS n FROM drives").get().n,
      applications: db.prepare("SELECT COUNT(*) AS n FROM applications").get()
        .n,
      placed: db
        .prepare(
          "SELECT COUNT(DISTINCT student_id) AS n FROM applications WHERE status='selected'",
        )
        .get().n,
      byStatus: db
        .prepare(
          "SELECT status,COUNT(*) AS count FROM applications GROUP BY status",
        )
        .all(),
      byDepartment: db
        .prepare(
          "SELECT COALESCE(NULLIF(s.department,''),'Not specified') AS department,COUNT(DISTINCT s.user_id) AS students,COUNT(DISTINCT CASE WHEN a.status='selected' THEN s.user_id END) AS placed FROM students s LEFT JOIN applications a ON a.student_id=s.user_id GROUP BY s.department ORDER BY students DESC",
        )
        .all(),
    });
  }
  fail(404, "Endpoint not found.");
};
