const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");
const dataDir = process.env.DATA_DIR || path.join(__dirname, "..", "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, "placement.sqlite"));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('student','officer','recruiter')), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS firebase_accounts(firebase_uid TEXT PRIMARY KEY, user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, linked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS students(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, roll_number TEXT NOT NULL DEFAULT '', department TEXT NOT NULL DEFAULT '', graduation_year INTEGER, cgpa REAL, backlogs INTEGER NOT NULL DEFAULT 0, phone TEXT NOT NULL DEFAULT '', skills TEXT NOT NULL DEFAULT '', resume_url TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS companies(id INTEGER PRIMARY KEY, name TEXT NOT NULL, industry TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', owner_id INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS drives(id INTEGER PRIMARY KEY, company_id INTEGER NOT NULL REFERENCES companies(id), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', job_type TEXT NOT NULL, package TEXT NOT NULL DEFAULT '', deadline TEXT NOT NULL, min_cgpa REAL NOT NULL DEFAULT 0, allowed_departments TEXT NOT NULL DEFAULT '', max_backlogs INTEGER NOT NULL DEFAULT 0, graduation_year INTEGER, status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')), created_by INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS applications(id INTEGER PRIMARY KEY, drive_id INTEGER NOT NULL REFERENCES drives(id), student_id INTEGER NOT NULL REFERENCES users(id), status TEXT NOT NULL DEFAULT 'applied' CHECK(status IN ('applied','assessment','interview','selected','rejected')), aptitude_score REAL, technical_score REAL, result_notes TEXT NOT NULL DEFAULT '', applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(drive_id,student_id));
CREATE TABLE IF NOT EXISTS interviews(id INTEGER PRIMARY KEY, application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE, scheduled_at TEXT NOT NULL, location TEXT NOT NULL, notes TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS offers(id INTEGER PRIMARY KEY, application_id INTEGER NOT NULL UNIQUE REFERENCES applications(id), job_title TEXT NOT NULL, compensation TEXT NOT NULL DEFAULT '', joining_date TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','withdrawn')), letter BLOB, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS notifications(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, message TEXT NOT NULL, read_at TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, topic TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS resumes(student_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, content BLOB NOT NULL, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS password_resets(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL, used_at INTEGER);
CREATE TABLE IF NOT EXISTS account_access(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, verified INTEGER NOT NULL DEFAULT 0, approved INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS email_verifications(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS mail_queue(id INTEGER PRIMARY KEY, recipient TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, next_attempt INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, expires_at INTEGER, last_error TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS rate_limits(key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_app_student ON applications(student_id); CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id,id);`);
function event(topic) {
  db.prepare("INSERT INTO events(topic) VALUES (?)").run(topic);
}
function queueMail(recipient, subject, text, expiresAt = null) {
  db.prepare(
    "INSERT INTO mail_queue(recipient,subject,body,created_at,expires_at) VALUES (?,?,?,?,?)",
  ).run(recipient, subject, text, Date.now(), expiresAt);
}
function notify(userId, message) {
  db.prepare("INSERT INTO notifications(user_id,message) VALUES (?,?)").run(
    userId,
    message,
  );
  const recipient = db
    .prepare("SELECT email FROM users WHERE id=?")
    .get(userId);
  if (recipient)
    queueMail(recipient.email, "PlacementHub notification", message);
}
module.exports = { db, event, notify, queueMail, dataDir };
