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
const query = `SELECT a.*,u.name AS student_name,u.email AS student_email,s.department,s.cgpa,s.resume_url,EXISTS(SELECT 1 FROM resumes r WHERE r.student_id=s.user_id) AS has_resume,d.title AS drive_title,d.company_id,c.name AS company_name,c.owner_id FROM applications a JOIN users u ON u.id=a.student_id JOIN students s ON s.user_id=u.id JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id`;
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
      where = " WHERE a.student_id=$1 AND o.status!='draft'";
      args = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=$1";
      args = [user.id];
    }
    return json(
      res,
      200,
      await db.all(offerQuery + where + " ORDER BY o.id DESC", ...args),
    );
  }
  if (url.pathname === "/api/offers" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const app = await db.one(query + " WHERE a.id=$1", id(data.application_id));
    accessible(app, user);
    if (app.status !== "selected")
      fail(400, "Mark the applicant as selected before creating an offer.");
    const title = required(data.job_title, "Job title", 150),
      comp = optional(data.compensation, 150),
      joining = offerDate(data.joining_date),
      details = optional(data.details, 3000);
    if (joining && !/^\d{4}-\d{2}-\d{2}$/.test(joining))
      fail(400, "Enter a valid joining date.");
    if (await db.one("SELECT 1 FROM offers WHERE application_id=$1", app.id))
      fail(409, "An offer already exists for this application.");
    const result = await db.one(
      "INSERT INTO offers(application_id,job_title,compensation,joining_date,details) VALUES($1,$2,$3,$4,$5) RETURNING id",
      app.id,
      title,
      comp,
      joining,
      details,
    );
    await event("offers");
    return json(res, 201, { id: result.id });
  }
  const offerMatch = url.pathname.match(
    /^\/api\/offers\/(\d+)(?:\/(letter|publish|withdraw))?$/,
  );
  if (offerMatch) {
    const offer = await db.one(
      offerQuery + " WHERE o.id=$1",
      id(offerMatch[1]),
    );
    offerAccess(offer, user);
    const operation = offerMatch[2];
    if (operation === "letter" && req.method === "GET") {
      const row = await db.one(
        "SELECT letter FROM offers WHERE id=$1",
        offer.id,
      );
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
      const updated = await db.run(
        "UPDATE offers SET letter=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2 AND status='draft'",
        data,
        offer.id,
      );
      if (!updated.rowCount) fail(409, "Offer is no longer a draft.");
      await event("offers");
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
      const updated = await db.run(
        "UPDATE offers SET job_title=$1,compensation=$2,joining_date=$3,details=$4,updated_at=CURRENT_TIMESTAMP WHERE id=$5 AND status='draft'",
        title,
        comp,
        joining,
        details,
        offer.id,
      );
      if (!updated.rowCount) fail(409, "Offer is no longer a draft.");
      await event("offers");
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

      await db.transaction(async () => {
        const current = await db.one(
          offerQuery + " WHERE o.id=$1 FOR UPDATE OF o,a",
          offer.id,
        );
        if (
          current?.status !== offer.status ||
          current.application_status !== offer.application_status
        )
          fail(409, "Someone updated this offer. Refresh the page and review the changes before trying again.");
        await db.run(
          "UPDATE offers SET status=$1,updated_at=CURRENT_TIMESTAMP WHERE id=$2",
          operation === "publish" ? "published" : "withdrawn",
          offer.id,
        );
        await notify(
          offer.student_id,
          `Your ${offer.company_name} placement offer has been ${operation === "publish" ? "published" : "withdrawn"}.`,
        );
        await event("offers");
      });
      return json(res, 200, { ok: true });
    }
  }
  if (url.pathname === "/api/applications" && req.method === "GET") {
    let where = "",
      params = [];
    if (user.role === "student") {
      where = " WHERE a.student_id=$1";
      params = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=$1";
      params = [user.id];
    }
    return json(
      res,
      200,
      await db.all(query + where + " ORDER BY a.id DESC", ...params),
    );
  }
  if (url.pathname === "/api/applications" && req.method === "POST") {
    requireRole(user, "student");
    const driveId = id(data.drive_id);

    const insertedId = await db.transaction(async () => {
      const drive = await db.one(
        "SELECT d.*,c.name AS company_name,c.owner_id FROM drives d JOIN companies c ON c.id=d.company_id WHERE d.id=$1 FOR SHARE",
        driveId,
      );
      if (!drive) fail(404, "Drive not found.");
      const result = check(
        drive,
        await db.one(
          "SELECT * FROM students WHERE user_id=$1 FOR SHARE",
          user.id,
        ),
      );
      if (!result.eligible) fail(400, result.reasons.join(" "));
      if (
        await db.one(
          "SELECT 1 FROM applications WHERE drive_id=$1 AND student_id=$2",
          driveId,
          user.id,
        )
      )
        fail(409, "You have already applied to this drive.");
      const created = await db.one(
        "INSERT INTO applications(drive_id,student_id) VALUES($1,$2) RETURNING id",
        driveId,
        user.id,
      );
      await notify(drive.owner_id, `${user.name} applied for ${drive.title}.`);
      await notify(
        user.id,
        `Your application for ${drive.title} at ${drive.company_name} was submitted.`,
      );
      await event("applications");
      return created.id;
    });
    return json(res, 201, { id: insertedId });
  }
  const match = url.pathname.match(/^\/api\/applications\/(\d+)$/);
  if (match && req.method === "PATCH") {
    requireRole(user, "officer", "recruiter");
    await db.transaction(async () => {
      const app = await db.one(
        query + " WHERE a.id=$1 FOR UPDATE OF a",
        id(match[1]),
      );
      accessible(app, user);
      const status = data.status ?? app.status;
      if (
        ![
          "applied",
          "assessment",
          "interview",
          "selected",
          "rejected",
        ].includes(status)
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

      await db.run(
        "UPDATE applications SET status=$1,aptitude_score=$2,technical_score=$3,result_notes=$4,updated_at=CURRENT_TIMESTAMP WHERE id=$5",
        status,
        aptitude,
        technical,
        notes,
        app.id,
      );
      await notify(
        app.student_id,
        `Your application at ${app.company_name} is now marked as ${status === "rejected" ? "not selected" : status}.`,
      );
      await event("applications");
    });
    return json(res, 200, { ok: true });
  }
  if (url.pathname === "/api/interviews" && req.method === "GET") {
    let where = "",
      params = [];
    if (user.role === "student") {
      where = " WHERE a.student_id=$1";
      params = [user.id];
    } else if (user.role === "recruiter") {
      where = " WHERE c.owner_id=$1";
      params = [user.id];
    }
    return json(
      res,
      200,
      await db.all(
        `SELECT i.*,u.name AS student_name,d.title AS drive_title,c.name AS company_name FROM interviews i JOIN applications a ON a.id=i.application_id JOIN users u ON u.id=a.student_id JOIN drives d ON d.id=a.drive_id JOIN companies c ON c.id=d.company_id ${where} ORDER BY i.scheduled_at`,
        ...params,
      ),
    );
  }
  if (url.pathname === "/api/interviews" && req.method === "POST") {
    requireRole(user, "officer", "recruiter");
    const insertedId = await db.transaction(async () => {
      const app = await db.one(
        query + " WHERE a.id=$1 FOR UPDATE OF a",
        id(data.application_id),
      );
      accessible(app, user);
      const when = validDate(data.scheduled_at, "Interview date"),
        location = optional(data.location, 300);
      if (!location)
        fail(400, "Enter a location or a meeting link for the interview.");
      if (Date.parse(when) <= Date.now())
        fail(400, "Choose an interview time that hasn’t passed.");

      const result = await db.one(
        "INSERT INTO interviews(application_id,scheduled_at,location,notes) VALUES($1,$2,$3,$4) RETURNING id",
        app.id,
        when,
        location,
        optional(data.notes, 2000),
      );
      await db.run(
        "UPDATE applications SET status='interview',updated_at=CURRENT_TIMESTAMP WHERE id=$1",
        app.id,
      );
      await notify(
        app.student_id,
        `Your interview for ${app.drive_title} at ${app.company_name} is scheduled. Open Interviews for the time and location.`,
      );
      await event("interviews");
      return result.id;
    });
    return json(res, 201, { id: insertedId });
  }
  if (url.pathname === "/api/analytics" && req.method === "GET") {
    requireRole(user, "officer");
    return json(res, 200, {
      students: (await db.one("SELECT COUNT(*) AS n FROM students")).n,
      companies: (await db.one("SELECT COUNT(*) AS n FROM companies")).n,
      drives: (await db.one("SELECT COUNT(*) AS n FROM drives")).n,
      applications: (await db.one("SELECT COUNT(*) AS n FROM applications")).n,
      placed: (
        await db.one(
          "SELECT COUNT(DISTINCT student_id) AS n FROM applications WHERE status='selected'",
        )
      ).n,
      byStatus: await db.all(
        "SELECT status,COUNT(*) AS count FROM applications GROUP BY status",
      ),
      byDepartment: await db.all(
        "SELECT COALESCE(NULLIF(s.department,''),'Not specified') AS department,COUNT(DISTINCT s.user_id) AS students,COUNT(DISTINCT CASE WHEN a.status='selected' THEN s.user_id END) AS placed FROM students s LEFT JOIN applications a ON a.student_id=s.user_id GROUP BY s.department ORDER BY students DESC",
      ),
    });
  }
  fail(404, "Endpoint not found.");
};
