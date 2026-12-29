let user = null,
  view = "dashboard",
  register = false,
  needsOfficer = false,
  setupKeyRequired = false,
  stream = null,
  cache = {},
  pendingSession = null;
let pdfUploadsEnabled = false;
let firebaseWebKey = null;
let firebaseGoogleReady = null;
const rolePaths = {
  student: "/student",
  recruiter: "/recruiter",
  officer: "/placement",
};
const roleNames = {
  student: "Student",
  recruiter: "Recruiter",
  officer: "Placement officer",
};
let requestedRole =
  Object.keys(rolePaths).find(
    (role) => rolePaths[role] === location.pathname,
  ) || null;
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const date = (v) =>
  v
    ? new Date(v).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";
const field = (name, label, type = "text", value = "", extra = "") =>
  `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
async function api(path, options = {}) {
  const r = await fetch("/api/" + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "Request failed.");
  return data;
}
function post(path, data, method = "POST") {
  return api(path, { method, body: JSON.stringify(data) });
}
async function googleIdToken() {
  if (!firebaseGoogleReady) throw new Error("Google sign-in is not configured.");
  let sdk;
  try { sdk = await firebaseGoogleReady; }
  catch { throw new Error("Google sign-in could not load. Check your connection and try again."); }
  try {
    const result = await sdk.signInWithPopup(sdk.auth, new sdk.GoogleAuthProvider());
    return await result.user.getIdToken();
  } catch (err) {
    const messages = {
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Allow pop-ups for this site and try again.",
      "auth/unauthorized-domain": "This site is not an authorized domain in Firebase Authentication.",
      "auth/operation-not-allowed": "Enable Google as a sign-in provider in Firebase Authentication.",
      "auth/account-exists-with-different-credential": "A Firebase account already exists for this email with another sign-in method. Link Google to that Firebase account first.",
    };
    throw new Error(messages[err.code] || "Google sign-in failed. Check your Firebase configuration and try again.");
  } finally {
    await sdk.signOut(sdk.auth).catch(() => {});
  }
}
function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3500);
}
function error(e) {
  toast(e.message || "Something went wrong.");
}
function setAuthMode(on) {
  register = on;
  const label = requestedRole ? roleNames[requestedRole] : null;
  $("#authTitle").textContent = on
    ? label
      ? `Create ${label.toLowerCase()} account`
      : "Create your account"
    : label
      ? `${label} sign in`
      : "Welcome back";
  $("#authDescription").textContent = label
    ? `Access the ${label.toLowerCase()} portal.`
    : on
      ? "Join your university placement portal."
      : "Sign in to continue your placement journey.";
  $("#registerFields").hidden = !on;
  const select = $("#authForm [name=role]");
  select.parentElement.hidden = !!requestedRole;
  if (requestedRole && !(needsOfficer && requestedRole !== "officer"))
    select.value = requestedRole;
  const keyNeeded =
    on &&
    ((needsOfficer &&
      setupKeyRequired &&
      (!requestedRole || requestedRole === "officer")) ||
      (!needsOfficer && requestedRole === "officer"));
  $("#setupKeyLabel").hidden = !keyNeeded;
  $("#setupKeyLabel input").required = keyNeeded;
  $("#setupKeyLabel").firstChild.textContent = needsOfficer
    ? "Deployment setup key"
    : "Officer registration key";
  $("#authSubmit").textContent = on ? "Create account →" : "Sign in →";
  $("#authSwitch").textContent = on ? "Sign in" : "Create an account";
  $("#authSwitchText").firstChild.textContent = on
    ? "Already registered? "
    : "New here? ";
  $("#authSwitchText").hidden = needsOfficer;
  $("#authError").textContent =
    needsOfficer && requestedRole && requestedRole !== "officer"
      ? "A placement officer must set up the portal first."
      : "";
  $("#authForm [name=name]").required = on;
  $("#authForm [name=password]").autocomplete = on
    ? "new-password"
    : "current-password";
}
function modal(title, content) {
  $("#modalContent").innerHTML = `<h2>${esc(title)}</h2>${content}`;
  $("#modalWrap").classList.add("open");
  $("#modalWrap").setAttribute("aria-hidden", "false");
}
function closeModal() {
  $("#modalWrap").classList.remove("open");
  $("#modalWrap").setAttribute("aria-hidden", "true");
}
function formModal(title, content, save) {
  modal(
    title,
    `<form id="modalForm">${content}<p class="form-error" id="modalError" role="alert"></p><button class="primary" type="submit">${esc(save)}</button></form>`,
  );
}
function bindForm(fn) {
  $("#modalForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const button = e.currentTarget.querySelector("button[type=submit]");
    button.disabled = true;
    try {
      const result = await fn(Object.fromEntries(new FormData(e.currentTarget)));
      closeModal();
      await refresh();
      toast(result?.message || "Saved successfully.");
    } catch (err) {
      $("#modalError").textContent = err.message;
    } finally {
      button.disabled = false;
    }
  });
}
function heading(kicker, title, description, action = "") {
  return `<div class="section-heading"><div><p class="eyebrow">${esc(kicker)}</p><h2>${esc(title)}</h2><p>${esc(description)}</p></div>${action}</div>`;
}
function empty(message) {
  return `<div class="empty-state"><span>✧</span><h3>Nothing here yet</h3><p>${esc(message)}</p></div>`;
}
function status(s) {
  return `<span class="pill ${s === "selected" ? "green-pill" : s === "rejected" || s === "closed" ? "gray-pill" : s === "interview" ? "purple-pill" : "blue-pill"}">${esc(s.replaceAll("_", " ").toUpperCase())}</span>`;
}
function table(headers, rows) {
  return `<section class="panel table-panel"><table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></section>`;
}
function stat(label, value, icon, color) {
  return `<article class="stat"><div class="stat-icon ${color}">${icon}</div><div><span>${esc(label)}</span><strong>${esc(value)}</strong></div></article>`;
}
function staffDashboard(role, drives, apps, interviews, companies) {
  const officer = role === "officer";
  const own = officer
    ? drives
    : drives.filter((d) =>
        companies.some((c) => c.id === d.company_id && c.owner_id === user.id),
      );
  const upcoming = interviews.filter(
    (i) => Date.parse(i.scheduled_at) >= Date.now(),
  );
  const a = cache.analytics || {};
  return `<div class="hero"><div><p class="eyebrow">${officer ? "PLACEMENT OFFICE" : "RECRUITER WORKSPACE"}</p><h2>${officer ? "Manage your campus placements." : "Find your next great hire."}</h2><p>${officer ? "Track students, drives, applications, and placement outcomes." : "Manage your company’s drives, applicants, interviews, and offers."}</p><button class="primary" data-view="${officer ? "students" : "applications"}">${officer ? "View students" : "View applications"} <span>→</span></button></div><div class="hero-graphic"><div class="orbit o1"></div><div class="orbit o2"></div><div class="launch">↗</div></div></div><div class="stat-grid">${stat(officer ? "REGISTERED STUDENTS" : "YOUR COMPANIES", officer ? (a.students ?? 0) : companies.filter((c) => c.owner_id === user.id).length, "♙", "purple")}${stat(officer ? "PLACED STUDENTS" : "YOUR DRIVES", officer ? (a.placed ?? 0) : own.length, "◈", "green")}${stat("APPLICATIONS", apps.length, "▣", "orange")}${stat("UPCOMING INTERVIEWS", upcoming.length, "◷", "blue")}</div><div class="two-col"><section class="panel"><div class="panel-header"><div><p class="eyebrow">${officer ? "PLACEMENT DRIVES" : "YOUR RECRUITMENT"}</p><h3>${officer ? "Recent drives" : "Your company drives"}</h3></div><button class="text-button" data-view="drives">View all →</button></div>${
    own.length
      ? own
          .slice(0, 4)
          .map(
            (d) =>
              `<div class="drive-mini"><div class="company-logo">${esc(d.company_name[0].toUpperCase())}</div><div><strong>${esc(d.company_name)} · ${esc(d.title)}</strong><small>${esc(d.job_type)} · ${esc(d.location || "Location not specified")}</small></div>${status(d.status)}</div>`,
          )
          .join("")
      : empty(
          officer
            ? "No placement drives have been created."
            : "Register a company and create your first drive.",
        )
  }</section><section class="panel"><div class="panel-header"><div><p class="eyebrow">APPLICATION PIPELINE</p><h3>Recent applications</h3></div><button class="text-button" data-view="applications">View all →</button></div>${
    apps.length
      ? apps
          .slice(0, 4)
          .map(
            (a) =>
              `<div class="timeline-row"><div><strong>${esc(a.student_name)} · ${esc(a.drive_title)}</strong><small>${esc(a.company_name)} · ${esc(a.status)}</small></div></div>`,
          )
          .join("")
      : empty("Applications will appear here as students apply.")
  }</section></div>`;
}
function setView(v) {
  view = v;
  $$(".nav-item").forEach((b) =>
    b.classList.toggle("active", b.dataset.view === v),
  );
  $("#pageTitle").textContent = {
    dashboard: "Overview",
    drives: "Placement drives",
    applications: "Applications",
    interviews: "Interviews",
    results: "Results",
    offers: "Placement offers",
    profile: "My profile",
    students: "Students",
    companies: "Companies",
    analytics: "Analytics",
    notifications: "Notifications",
  }[v];
  $("#sidebar").classList.remove("open");
  render();
}
async function refresh() {
  if (!user) return;
  const jobs = [
    ["drives", "drives"],
    ["companies", "companies"],
    ["applications", "applications"],
    ["interviews", "interviews"],
    ["offers", "offers"],
    ["notifications", "notifications"],
  ];
  if (user.role === "student") jobs.push(["profile", "students/me"]);
  if (user.role === "officer")
    jobs.push(
      ["analytics", "analytics"],
      ["students", "students"],
      ["accounts", "auth/accounts"],
    );
  const values = await Promise.all(
    jobs.map(async ([key, path]) => [key, await api(path)]),
  );
  cache = Object.fromEntries(values);
  const count = cache.notifications.filter((n) => !n.read_at).length;
  $("#unreadCount").hidden = !count;
  $("#unreadCount").textContent = count;
  render();
}
function render() {
  if (!user) return;
  const target = $("#pageContent");
  const drives = cache.drives || [],
    apps = cache.applications || [],
    interviews = cache.interviews || [],
    companies = cache.companies || [];
  let html = "";
  if (view === "dashboard") {
    const upcoming = interviews.filter(
      (i) => Date.parse(i.scheduled_at) >= Date.now(),
    );
    html = `<div class="hero"><div><p class="eyebrow">YOUR PLACEMENT WORKSPACE</p><h2>Good to see you,<br>${esc(user.name.split(" ")[0])}.</h2><p>Manage opportunities, applications, and placement activity in one place.</p><button class="primary" data-view="drives">Explore placement drives <span>→</span></button></div><div class="hero-graphic"><div class="orbit o1"></div><div class="orbit o2"></div><div class="launch">↗</div><span class="star s1">✦</span><span class="star s2">✧</span></div></div><div class="stat-grid">${stat("OPEN DRIVES", drives.filter((d) => d.status === "open" && Date.parse(d.deadline) > Date.now()).length, "◈", "purple")}${stat("APPLICATIONS", apps.length, "▣", "orange")}${stat("UPCOMING INTERVIEWS", upcoming.length, "◷", "blue")}${stat("SELECTED", apps.filter((a) => a.status === "selected").length, "✓", "green")}</div><div class="two-col"><section class="panel"><div class="panel-header"><div><p class="eyebrow">OPPORTUNITIES</p><h3>Recent placement drives</h3></div><button class="text-button" data-view="drives">View all →</button></div>${
      drives.length
        ? drives
            .slice(0, 4)
            .map(
              (d) =>
                `<div class="drive-mini"><div class="company-logo">${esc(d.company_name[0].toUpperCase())}</div><div><strong>${esc(d.company_name)} · ${esc(d.title)}</strong><small>${esc(d.location || "Location not specified")} · ${esc(d.job_type)}</small></div>${status(d.status)}</div>`,
            )
            .join("")
        : empty("Placement drives will appear here once created.")
    }</section><section class="panel"><div class="panel-header"><div><p class="eyebrow">YOUR SCHEDULE</p><h3>Upcoming interviews</h3></div><button class="text-button" data-view="interviews">View all →</button></div>${
      upcoming.length
        ? upcoming
            .slice(0, 4)
            .map(
              (i) =>
                `<div class="timeline-row"><div><strong>${esc(i.company_name)} · ${esc(i.drive_title)}</strong><small>${esc(date(i.scheduled_at))}</small></div></div>`,
            )
            .join("")
        : empty("Scheduled interviews will appear here.")
    }</section></div>`;
  }
  if (view === "dashboard" && user.role !== "student")
    html = staffDashboard(user.role, drives, apps, interviews, companies);
  if (view === "drives") {
    html =
      heading(
        "DISCOVER OPPORTUNITIES",
        "Placement drives",
        "Find open roles and review their eligibility criteria.",
        user.role !== "student"
          ? '<button class="primary" data-action="new-drive">+ Create drive</button>'
          : "",
      ) +
      `<div class="filterbar"><div class="search">⌕ <input id="driveSearch" type="search" aria-label="Search placement drives by company or role" placeholder="Search by company or role"></div></div><div class="drive-grid">${drives.length ? drives.map((d) => `<article class="drive-card" data-search="${esc((d.company_name + " " + d.title).toLowerCase())}"><div class="card-top"><div class="company-logo">${esc(d.company_name[0].toUpperCase())}</div>${status(d.status)}</div><h3>${esc(d.company_name)}</h3><p class="role">${esc(d.title)}</p><div class="card-meta"><span>⌖ ${esc(d.location || "Not specified")}</span><span>◷ ${esc(d.job_type)}</span><span>${esc(d.package || "Package not specified")}</span></div><p class="criteria">Min CGPA ${esc(d.min_cgpa)} · Max backlogs ${esc(d.max_backlogs)}<br>${esc(d.allowed_departments || "All departments")}${d.graduation_year ? " · " + esc(d.graduation_year) : ""}</p><div class="card-footer"><small>Deadline: ${esc(date(d.deadline))}</small>${user.role === "student" ? `<button class="primary" data-action="apply" data-id="${d.id}">View & apply</button>` : user.role === "officer" || companies.find((c) => c.id === d.company_id)?.owner_id === user.id ? `<button class="outline" data-action="toggle-drive" data-id="${d.id}">${d.status === "open" ? "Close" : "Reopen"}</button>` : ""}</div>${user.role === "officer" ? `<div class="eligibility-action"><button class="text-button" data-action="eligible-students" data-id="${d.id}">View eligible students →</button></div>` : ""}</article>`).join("") : empty(user.role === "student" ? "There are no placement drives to explore yet. Check back soon." : "No placement drives have been created yet.")}</div><p id="driveSearchEmpty" class="search-empty" role="status" hidden>No drives match your search. Try another company or role.</p>`;
  }
  if (view === "applications") {
    html =
      heading(
        "TRACK PROGRESS",
        "Applications",
        user.role === "student"
          ? "Follow your applications and their current stage."
          : "Review candidates, record scores, and update their progress.",
      ) +
      (apps.length
        ? table(
            [
              "COMPANY & ROLE",
              user.role === "student" ? "APPLIED" : "STUDENT",
              "STAGE",
              "SCORES",
              "",
            ],
            apps.map(
              (a) =>
                `<tr><td><strong>${esc(a.company_name)}</strong><br><small>${esc(a.drive_title)}</small></td><td>${user.role === "student" ? esc(date(a.applied_at + "Z")) : esc(a.student_name)}</td><td>${status(a.status)}</td><td>${a.aptitude_score ?? "—"} / ${a.technical_score ?? "—"}</td><td><button class="text-button" data-action="application" data-id="${a.id}">${user.role === "student" ? "Details" : "Manage"} →</button></td></tr>`,
            ),
          )
        : empty(user.role === "student" ? "You haven’t applied to any drives yet. Explore placement drives to get started." : "Applications will appear here when students apply."));
  }
  if (view === "interviews") {
    html =
      heading(
        "BE PREPARED",
        "Interview schedule",
        "Keep track of interview dates and locations.",
      ) +
      (interviews.length
        ? `<div class="schedule-grid">${interviews.map((i) => `<article class="schedule-card"><div class="schedule-date"><b>${esc(new Date(i.scheduled_at).getDate())}</b><span>${esc(new Date(i.scheduled_at).toLocaleString(undefined, { month: "short" }).toUpperCase())}</span></div><div><span class="pill purple-pill">INTERVIEW</span><h3>${esc(i.company_name)} · ${esc(i.drive_title)}</h3><p>${esc(date(i.scheduled_at))} · ${esc(i.location)}${user.role !== "student" ? "<br>Candidate: " + esc(i.student_name) : ""}${i.notes ? "<br>" + esc(i.notes) : ""}</p></div></article>`).join("")}</div>`
        : empty(user.role === "student" ? "You don’t have any interviews scheduled yet." : "No interviews have been scheduled yet."));
  }
  if (view === "results") {
    const results = apps.filter((a) =>
      ["selected", "rejected"].includes(a.status),
    );
    html =
      heading(
        "PLACEMENT OUTCOMES",
        "Results",
        "View selection decisions and recorded assessment scores.",
      ) +
      (results.length
        ? table(
            [
              "COMPANY & ROLE",
              user.role === "student" ? "APPLIED" : "STUDENT",
              "RESULT",
              "APTITUDE / TECHNICAL",
              "NOTES",
            ],
            results.map(
              (a) =>
                `<tr><td><strong>${esc(a.company_name)}</strong><br><small>${esc(a.drive_title)}</small></td><td>${esc(user.role === "student" ? date(a.applied_at + "Z") : a.student_name)}</td><td>${status(a.status)}</td><td>${a.aptitude_score ?? "—"} / ${a.technical_score ?? "—"}</td><td>${esc(a.result_notes || "—")}</td></tr>`,
            ),
          )
        : empty(user.role === "student" ? "Your selection results will appear here when they’re available." : "Selection results will appear here when published."));
  }
  if (view === "offers") {
    const offers = cache.offers || [];
    html =
      heading(
        "PLACEMENT OFFERS",
        "Offers & letters",
        user.role === "student"
          ? "Review offers and download your offer letters."
          : "Create offers for selected candidates and manage their letters.",
        user.role !== "student"
          ? '<button class="primary" data-action="new-offer">+ Create offer</button>'
          : "",
      ) +
      (offers.length
        ? table(
            [
              "COMPANY & ROLE",
              user.role === "student" ? "JOINING DATE" : "STUDENT",
              "COMPENSATION",
              "STATUS",
              "",
            ],
            offers.map(
              (o) =>
                `<tr><td><strong>${esc(o.company_name)}</strong><br><small>${esc(o.job_title)}</small></td><td>${esc(user.role === "student" ? o.joining_date || "Not specified" : o.student_name)}</td><td>${esc(o.compensation || "Not specified")}</td><td>${status(o.status)}</td><td><button class="text-button" data-action="offer" data-id="${o.id}">${user.role === "student" ? "View" : "Manage"} →</button></td></tr>`,
            ),
          )
        : empty(user.role === "student" ? "You don’t have any placement offers yet." : "Placement offers will appear here when created."));
  }
  if (view === "profile") {
    const p = cache.profile || {};
    html =
      heading(
        "STUDENT RECORD",
        "Profile & academics",
        "Keep your academic information current for eligibility matching.",
        '<button class="primary" data-action="edit-profile">Edit profile</button>',
      ) +
      `<div class="profile-layout"><section class="panel identity"><div class="large-avatar">${esc(initials(user.name))}</div><h3>${esc(user.name)}</h3><p>${esc(user.email)}</p><div class="chips"><span>${esc(p.department || "Department not set")}</span><span>${esc(p.graduation_year || "Year not set")}</span></div><hr><div class="contact-row">Roll number: ${esc(p.roll_number || "Not set")}</div><div class="contact-row">Phone: ${esc(p.phone || "Not set")}</div></section><section class="panel academics"><p class="eyebrow">ACADEMIC DETAILS</p><h3>Academic performance</h3><div class="grade-highlight"><div><span>CGPA</span><b>${p.cgpa ?? "—"}</b><small>out of 10.00</small></div><div>Backlogs: <strong>${esc(p.backlogs ?? 0)}</strong></div></div><div class="academic-list"><div><span>Skills</span><small>${esc(p.skills || "No skills added")}</small></div><div><span>Resume link</span><small>${p.resume_url ? esc(p.resume_url) : "No resume link added"}</small></div></div></section></div>`;
  }
  if (view === "students") {
    const students = cache.students || [];
    html =
      heading(
        "STUDENT RECORDS",
        "Students",
        "Registered students and academic details.",
        '<div class="account-actions"><button class="outline" data-action="new-officer">+ Create officer</button> <button class="primary" data-action="new-student">+ Create student</button></div>',
      ) +
      (students.length
        ? table(
            [
              "STUDENT",
              "ROLL NUMBER",
              "DEPARTMENT",
              "GRADUATION",
              "CGPA",
              "BACKLOGS",
            ],
            students.map(
              (s) =>
                `<tr><td><strong>${esc(s.name)}</strong><br><small>${esc(s.email)}</small></td><td>${esc(s.roll_number || "—")}</td><td>${esc(s.department || "—")}</td><td>${esc(s.graduation_year ?? "—")}</td><td>${esc(s.cgpa ?? "—")}</td><td>${esc(s.backlogs)}</td></tr>`,
            ),
          )
        : empty("No students have registered yet."));
  }
  if (view === "companies") {
    html =
      heading(
        "EMPLOYER DIRECTORY",
        "Partner companies",
        "Organisations participating in campus recruitment.",
        user.role !== "student"
          ? '<button class="primary" data-action="new-company">+ Add company</button>'
          : "",
      ) +
      (companies.length
        ? `<div class="company-grid">${companies.map((c) => `<article class="company-card"><div class="company-logo">${esc(c.name[0].toUpperCase())}</div><h3>${esc(c.name)}</h3><p>${esc(c.industry || "Industry not specified")}</p><p>${esc(c.description)}</p><footer>${drives.filter((d) => d.company_id === c.id).length} placement drives</footer></article>`).join("")}</div>`
        : empty("No companies have been registered yet."));
  }
  if (view === "analytics") {
    const a = cache.analytics || { byStatus: [], byDepartment: [] };
    html =
      heading(
        "PLACEMENT INSIGHTS",
        "Analytics dashboard",
        "Current progress across the placement cohort.",
      ) +
      `<div class="stat-grid">${stat("REGISTERED STUDENTS", a.students ?? 0, "♙", "purple")}${stat("PLACED STUDENTS", a.placed ?? 0, "✓", "green")}${stat("PARTNER COMPANIES", a.companies ?? 0, "▤", "orange")}${stat("APPLICATIONS", a.applications ?? 0, "▣", "blue")}</div><div class="analytics-grid"><section class="panel"><p class="eyebrow">APPLICATION PIPELINE</p><h3>Applications by status</h3>${a.byStatus.length ? a.byStatus.map((x) => `<div class="metric-row">${status(x.status)}<strong>${x.count}</strong></div>`).join("") : empty("No applications yet.")}</section><section class="panel"><p class="eyebrow">DEPARTMENT PERFORMANCE</p><h3>Placement rate</h3>${a.byDepartment.length ? a.byDepartment.map((x) => `<div class="dept-row"><span>${esc(x.department)}</span><b>${x.students ? Math.round((x.placed / x.students) * 100) : 0}%</b><div><i style="width:${x.students ? Math.round((x.placed / x.students) * 100) : 0}%"></i></div><small>${x.placed} of ${x.students} students</small></div>`).join("") : empty("No student records yet.")}</section></div>`;
  }
  if (view === "notifications") {
    const notes = cache.notifications || [];
    html =
      heading(
        "STAY UP TO DATE",
        "Notifications",
        "Updates about your placement activity.",
      ) +
      (notes.length
        ? `<section class="panel">${notes.map((n) => `<div class="notification-row"><div><strong>${esc(n.message)}</strong><small>${esc(date(n.created_at + "Z"))}</small></div>${!n.read_at ? `<button class="text-button" data-action="read-notification" data-id="${n.id}">Mark as read</button>` : ""}</div>`).join("")}</section>`
        : empty("You’re all caught up. New updates will appear here."));
  }
  target.innerHTML = html;
  if (view === "students" && user.role === "officer") {
    const accounts = cache.accounts || [];
    target.insertAdjacentHTML(
      "beforeend",
      `<div class="section-heading accounts-heading"><div><p class="eyebrow">ACCOUNT ACCESS</p><h2>Account access</h2><p>Recruiters require placement officer approval in production.</p></div></div>${
        accounts.length
          ? table(
              ["NAME", "ROLE", "EMAIL", "APPROVAL"],
              accounts.map(
                (a) =>
                  `<tr><td>${esc(a.name)}</td><td>${esc(a.role)}</td><td>${esc(a.email)}</td><td>${a.role !== "recruiter" ? "—" : a.approved ? "Approved" : a.approval_required ? `<button class="text-button" data-action="approve-recruiter" data-id="${a.id}">Approve</button>` : "Not required locally"}</td></tr>`,
              ),
            )
          : empty("No accounts have registered.")
      }`,
    );
  }
  if (view === "profile") {
    const p = cache.profile || {};
    target.insertAdjacentHTML(
      "beforeend",
      `<section class="panel resume-panel"><p class="eyebrow">RESUME DOCUMENT</p><h3>Resume PDF</h3>${pdfUploadsEnabled ? "<p>Upload a PDF up to 5 MB. Recruiters can download it after you apply to their company.</p>" : "<p>PDF uploads are currently unavailable. Add a resume link using Edit profile.</p>"}${p.has_resume ? `<a class="text-button" href="/api/students/${user.id}/resume">Download current resume</a> <button class="text-button" data-action="delete-resume">Remove</button>` : "<p>No resume uploaded.</p>"}${pdfUploadsEnabled ? '<form id="resumeForm"><label>Choose a PDF<input type="file" name="resume" accept="application/pdf,.pdf" required></label><button class="primary" type="submit">Upload resume</button></form>' : ""}</section>`,
    );
    if ($("#resumeForm")) $("#resumeForm").onsubmit = async (e) => {
      e.preventDefault();
      const file = e.currentTarget.elements.resume.files[0];
      if (!file || file.size > 5 * 1024 * 1024)
        return toast("Choose a PDF file of at most 5 MB.");
      try {
        const r = await fetch("/api/students/me/resume", {
          method: "PUT",
          headers: { "Content-Type": "application/pdf" },
          body: file,
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        await refresh();
        toast("Resume uploaded.");
      } catch (err) {
        error(err);
      }
    };
  }
}
function safeResumeLink(value) {
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : ""; }
  catch { return ""; }
}
function resumeForApplicant(application) {
  if (application.has_resume) {
    return `<a class="text-button" href="/api/students/${application.student_id}/resume">Download student resume</a>`;
  }
  const url = safeResumeLink(application.resume_url);
  if (url) {
    return `<a class="text-button" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open student resume link</a>`;
  }
  return "No resume provided.";
}
function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}
async function action(name, id) {
  const d = (cache.drives || []).find((x) => x.id === id),
    a = (cache.applications || []).find((x) => x.id === id);
  if (name === "new-offer") {
    const existing = new Set((cache.offers || []).map((o) => o.application_id));
    const candidates = (cache.applications || []).filter(
      (a) => a.status === "selected" && !existing.has(a.id),
    );
    if (!candidates.length)
      return toast(
        "Select an applicant first, or all selected applicants already have offers.",
      );
    formModal(
      "Create placement offer",
      `<p>Save a draft, upload its letter, and publish it when ready.</p><label>Selected application<select name="application_id" required>${candidates.map((a) => `<option value="${a.id}">${esc(a.student_name)} · ${esc(a.company_name)} · ${esc(a.drive_title)}</option>`).join("")}</select></label>${field("job_title", "Job title", "text", "", 'required maxlength="150"')}${field("compensation", "Compensation")}${field("joining_date", "Joining date", "date")}<label>Offer details<textarea name="details" rows="3"></textarea></label>`,
      "Save draft",
    );
    bindForm((data) => post("offers", data));
  }
  if (name === "offer") {
    const o = (cache.offers || []).find((x) => x.id === id);
    if (!o) return;
    const canManage = user.role !== "student",
      canEdit = canManage && o.status === "draft";
    modal(
      `${o.company_name} · ${o.job_title}`,
      `<p>${canManage ? "Student: " + esc(o.student_name) + "<br>" : ""}Status: ${status(o.status)}<br>Compensation: ${esc(o.compensation || "Not specified")}<br>Joining date: ${esc(o.joining_date || "Not specified")}</p><p>${esc(o.details || "No additional details.")}</p>${o.has_letter ? `<p><a class="text-button" href="/api/offers/${o.id}/letter">Download offer letter ↓</a></p>` : "<p>No offer letter has been uploaded.</p>"}${canEdit ? `<form id="offerLetterForm"><label>Offer letter PDF (maximum 5 MB)<input type="file" name="letter" accept="application/pdf,.pdf" required></label><button class="outline" type="submit">Upload letter</button></form><p><button class="outline" data-action="edit-offer" data-id="${o.id}">Edit draft</button> <button class="primary" data-action="publish-offer" data-id="${o.id}">Publish offer</button></p>` : ""}${canManage && o.status === "published" ? `<button class="outline" data-action="withdraw-offer" data-id="${o.id}">Withdraw offer</button>` : ""}`,
    );
    if (canEdit)
      $("#offerLetterForm").onsubmit = async (e) => {
        e.preventDefault();
        const file = e.currentTarget.elements.letter.files[0];
        if (!file || file.size > 5 * 1024 * 1024)
          return toast("Choose a PDF file of at most 5 MB.");
        try {
          const response = await fetch(`/api/offers/${o.id}/letter`, {
            method: "PUT",
            headers: { "Content-Type": "application/pdf" },
            body: file,
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          closeModal();
          await refresh();
          toast("Offer letter uploaded.");
        } catch (err) {
          error(err);
        }
      };
  }
  if (name === "edit-offer") {
    const o = (cache.offers || []).find((x) => x.id === id);
    if (!o) return;
    formModal(
      "Edit offer draft",
      `${field("job_title", "Job title", "text", o.job_title, 'required maxlength="150"')}${field("compensation", "Compensation", "text", o.compensation)}${field("joining_date", "Joining date", "date", o.joining_date)}<label>Offer details<textarea name="details" rows="3">${esc(o.details)}</textarea></label>`,
      "Save draft",
    );
    bindForm((data) => post(`offers/${o.id}`, data, "PATCH"));
  }
  if (name === "publish-offer" || name === "withdraw-offer") {
    const o = (cache.offers || []).find((x) => x.id === id);
    if (!o) return;
    const verb = name === "publish-offer" ? "publish" : "withdraw";
    if (
      !confirm(
        `${verb === "publish" ? "Publish" : "Withdraw"} the offer for ${o.student_name}? The student will be notified.`,
      )
    )
      return;
    await post(`offers/${id}/${verb}`, {});
    closeModal();
    await refresh();
    toast(`Offer ${verb === "publish" ? "published" : "withdrawn"}.`);
  }
  if (name === "eligible-students" && d) {
    const result = await api(`eligibility/${id}/students`);
    const students = result.students;
    modal(
      `Eligible students · ${d.company_name}`,
      `<p>${esc(d.title)} · Minimum CGPA ${esc(d.min_cgpa)} · ${students.length} eligible ${students.length === 1 ? "student" : "students"}</p>${students.length ? `<div class="eligible-list">${students.map((s) => `<div class="eligible-row"><div><strong>${esc(s.name)}</strong><small>${esc(s.email)} · ${esc(s.department || "Department not specified")}</small></div><div><strong>${esc(s.cgpa ?? "—")} CGPA</strong><small>${s.application_status ? esc(s.application_status) : "Not applied"}</small></div></div>`).join("")}</div>` : "<p>No students currently meet this drive’s criteria, or the drive is closed.</p>"}`,
    );
  }
  if (name === "approve-recruiter") {
    await post(`auth/accounts/${id}/approve`, {}, "PATCH");
    await refresh();
    toast("Recruiter approved.");
  }
  if (name === "delete-resume") {
    await api("students/me/resume", { method: "DELETE" });
    await refresh();
    toast("Resume removed.");
  }
  if (name === "new-company") {
    formModal(
      "Register company",
      `${field("name", "Company name", "text", "", 'required maxlength="150"')}${field("industry", "Industry")}${field("website", "Website", "url")}<label>Description<textarea name="description" rows="3"></textarea></label>`,
      "Register company",
    );
    bindForm((data) => post("companies", data));
  }
  if (name === "new-drive") {
    const companies = (cache.companies || []).filter(
      (c) => user.role === "officer" || c.owner_id === user.id,
    );
    if (!companies.length)
      return toast("Register a company before creating a drive.");
    formModal(
      "Create placement drive",
      `<label>Company<select name="company_id" required>${companies.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></label>${field("title", "Job title", "text", "", "required")}<label>Job type<select name="job_type"><option>Full-time</option><option>Internship</option><option>Part-time</option></select></label>${field("location", "Location")}${field("package", "Compensation")}${field("deadline", "Application deadline", "datetime-local", "", "required")}${field("min_cgpa", "Minimum CGPA", "number", "0", 'min="0" max="10" step="0.01" required')}${field("max_backlogs", "Maximum backlogs", "number", "0", 'min="0" max="100" step="1" required')}${field("graduation_year", "Graduation year (leave empty for any)", "number", "", 'min="1950" max="2100"')}${field("allowed_departments", "Eligible departments (comma separated)")}<label>Role description<textarea name="description" rows="3"></textarea></label>`,
      "Create drive",
    );
    bindForm((data) =>
      post("drives", {
        ...data,
        deadline: new Date(data.deadline).toISOString(),
      }),
    );
  }
  if (name === "toggle-drive" && d) {
    await post(
      `drives/${id}/status`,
      { status: d.status === "open" ? "closed" : "open" },
      "PATCH",
    );
    await refresh();
    toast("Drive status updated.");
  }
  if (name === "apply" && d) {
    const eligibility = await api(`eligibility/${id}`);
    const already = (cache.applications || []).some((x) => x.drive_id === id);
    modal(
      `${d.company_name} · ${d.title}`,
      `<p>${esc(d.description || "No description provided.")}</p><div class="detail-box"><strong>Eligibility</strong><p>${eligibility.eligible ? "Your profile meets the criteria." : esc(eligibility.reasons.join(" "))}</p><p>Deadline: ${esc(date(d.deadline))}</p></div>${already ? "<p>You have already applied to this drive.</p>" : eligibility.eligible ? '<button class="primary" id="submitApplication">Submit application →</button>' : ""}`,
    );
    if ($("#submitApplication"))
      $("#submitApplication").onclick = async () => {
        try {
          $("#submitApplication").disabled = true;
          await post("applications", { drive_id: id });
          closeModal();
          await refresh();
          toast("Application submitted.");
        } catch (e) {
          error(e);
          $("#submitApplication").disabled = false;
        }
      };
  }
  if (name === "application" && a) {
    if (user.role === "student") {
      modal(
        `${a.company_name} · ${a.drive_title}`,
        `<p>Current stage: ${status(a.status)}</p><p>Aptitude score: ${esc(a.aptitude_score ?? "Not published")} / 100<br>Technical score: ${esc(a.technical_score ?? "Not published")} / 100</p><p>${esc(a.result_notes || "No result notes have been added.")}</p>`,
      );
      return;
    }
    formModal(
      `Manage ${a.student_name}`,
      `<p>${esc(a.company_name)} · ${esc(a.drive_title)}<br>CGPA: ${esc(a.cgpa ?? "Not provided")} · ${esc(a.department || "Department not set")}<br>${resumeForApplicant(a)}</p><label>Application stage<select name="status">${["applied", "assessment", "interview", "selected", "rejected"].map((s) => `<option value="${s}" ${a.status === s ? "selected" : ""}>${s[0].toUpperCase() + s.slice(1)}</option>`).join("")}</select></label>${field("aptitude_score", "Aptitude score (0–100)", "number", a.aptitude_score ?? "", 'min="0" max="100" step="0.01"')}${field("technical_score", "Technical score (0–100)", "number", a.technical_score ?? "", 'min="0" max="100" step="0.01"')}<label>Result notes<textarea name="result_notes" rows="3">${esc(a.result_notes)}</textarea></label>`,
      "Save changes",
    );
    $("#modalForm").insertAdjacentHTML(
      "beforeend",
      ' <button class="outline" type="button" id="scheduleInterview">Schedule interview</button>',
    );
    $("#scheduleInterview").onclick = () => action("schedule", id);
    bindForm((data) => post(`applications/${id}`, data, "PATCH"));
  }
  if (name === "schedule" && a) {
    formModal(
      "Schedule interview",
      `<p>${esc(a.student_name)} · ${esc(a.company_name)} · ${esc(a.drive_title)}</p>${field("scheduled_at", "Date and time", "datetime-local", "", "required")}${field("location", "Location or meeting link", "text", "", "required")}<label>Notes<textarea name="notes" rows="3"></textarea></label>`,
      "Schedule interview",
    );
    bindForm((data) =>
      post("interviews", {
        ...data,
        application_id: id,
        scheduled_at: new Date(data.scheduled_at).toISOString(),
      }),
    );
  }
  if (name === "edit-profile") {
    const p = cache.profile;
    formModal(
      "Edit profile",
      `${field("roll_number", "Roll number", "text", p.roll_number)}${field("department", "Department", "text", p.department)}${field("graduation_year", "Graduation year", "number", p.graduation_year ?? "", 'min="1950" max="2100" step="1"')}${field("cgpa", "CGPA (out of 10)", "number", p.cgpa ?? "", 'min="0" max="10" step="0.01"')}${field("backlogs", "Current backlogs", "number", p.backlogs, 'min="0" max="100" step="1" required')}${field("phone", "Phone", "tel", p.phone)}${field("skills", "Skills (comma separated)", "text", p.skills)}${field("resume_url", "Resume link", "url", p.resume_url)}`,
      "Save profile",
    );
    bindForm((data) => post("students/me", data, "PUT"));
  }
  if (name === "new-student") {
    formModal(
      "Create student account",
      `<p>The student can sign in and complete their academic profile after account setup.</p>${field("name", "Full name", "text", "", 'required maxlength="120"')}${field("email", "University email address", "email", "", 'required maxlength="200"')}${field("password", "Temporary password", "password", "", 'required minlength="10" maxlength="200" autocomplete="new-password"')}`,
      "Create student",
    );
    bindForm((data) => post("auth/students", data));
  }
  if (name === "new-officer") {
    formModal(
      "Add placement officer",
      `<p>Create a separate account for another placement officer.</p>${field("name", "Full name", "text", "", 'required maxlength="120"')}${field("email", "Email address", "email", "", 'required maxlength="200"')}${field("password", "Temporary password", "password", "", 'required minlength="10" maxlength="200" autocomplete="new-password"')}`,
      "Create officer",
    );
    bindForm((data) => post("auth/officers", data));
  }
  if (name === "read-notification") {
    await post(`notifications/${id}/read`, {}, "PATCH");
    await refresh();
  }
}
async function loggedIn(u) {
  user = u;
  pendingSession = u;
  requestedRole = u.role;
  if (location.pathname !== rolePaths[u.role])
    history.replaceState(null, "", rolePaths[u.role]);
  $("#landing").hidden = true;
  $("#roleLanding").hidden = true;
  $("#authScreen").hidden = true;
  $("#appShell").hidden = false;
  $("#eyebrow").textContent = roleNames[u.role].toUpperCase() + " PORTAL";
  $("#userName").textContent = u.name;
  $("#userRole").textContent = roleNames[u.role];
  $("#avatar").textContent = $("#topAvatar").textContent = initials(u.name);
  $$(".student-only").forEach((el) => (el.hidden = u.role !== "student"));
  $$(".officer-only").forEach((el) => (el.hidden = u.role !== "officer"));
  setView("dashboard");
  await refresh();
  if (stream) stream.close();
  stream = new EventSource("/api/events");
  stream.addEventListener("update", () => refresh().catch(error));
  stream.onopen = () => {
    $("#liveIndicator").textContent = "● Live";
    $("#liveIndicator").classList.remove("disconnected");
  };
  stream.onerror = () => {
    $("#liveIndicator").textContent = "● Reconnecting";
    $("#liveIndicator").classList.add("disconnected");
  };
}
const roleLandingContent = {
  student: {
    tag: "STUDENT PORTAL", title: "Your next opportunity starts here.",
    description: "Find placement drives that match your profile, apply with confidence, and follow every step of your journey.",
    features: [["Build your profile", "Keep your education, skills and resume together."], ["Find eligible drives", "See requirements and understand your eligibility."], ["Track your progress", "Follow applications, interviews and offers in one place."]],
    note: "Already have an account? Sign in to continue your journey."
  },
  recruiter: {
    tag: "RECRUITER PORTAL", title: "Meet the talent behind tomorrow.",
    description: "Connect your company with students and manage your placement activities from one clear workspace.",
    features: [["Introduce your company", "Register your organisation and share its details."], ["Manage placement drives", "Create opportunities and reach eligible students."], ["Keep hiring on track", "Review applications and coordinate interviews."]],
    note: "Recruiter accounts require placement officer approval."
  },
  officer: {
    tag: "PLACEMENT OFFICER PORTAL", title: "Bring every opportunity together.",
    description: "Support students and recruiters with a shared view of drives, applications, results and placement activity.",
    features: [["Support your students", "Manage student profiles and academic records."], ["Coordinate with companies", "Review recruiter accounts and placement drives."], ["See the bigger picture", "Follow outcomes and placement activity as they happen."]],
    note: "Officer accounts are managed by the placement team."
  }
};
function showRoleLanding() {
  const content = roleLandingContent[requestedRole];
  if (!content) return showLanding();
  $("#landing").hidden = true;
  $("#roleLanding").hidden = false;
  $("#authScreen").hidden = true;
  $("#appShell").hidden = true;
  $("#roleLandingTag").textContent = content.tag;
  $("#roleLandingTitle").textContent = content.title;
  $("#roleLandingDescription").textContent = content.description;
  $("#roleLandingNote").textContent = content.note;
  $("#roleFeatures").innerHTML = content.features.map(([title, detail]) => `<li><span aria-hidden="true">✓</span><div><strong>${esc(title)}</strong><p>${esc(detail)}</p></div></li>`).join("");
  window.scrollTo(0, 0);
}
$$('[data-role-auth]').forEach(button => button.addEventListener('click', () => showAuth(button.dataset.roleAuth)));
function showAuth(mode) {
  if (pendingSession) {
    loggedIn(pendingSession).catch(error);
    return;
  }
  $("#landing").hidden = true;
  $("#roleLanding").hidden = true;
  $("#authScreen").hidden = false;
  $("#appShell").hidden = true;
  setAuthMode(
    (needsOfficer && (!requestedRole || requestedRole === "officer")) ||
      (!needsOfficer && mode === "register"),
  );
  window.scrollTo(0, 0);
}
function showLanding() {
  requestedRole = null;
  if (location.pathname !== "/") history.pushState(null, "", "/");
  $("#landing").hidden = false;
  $("#roleLanding").hidden = true;
  $("#authScreen").hidden = true;
  $("#appShell").hidden = true;
  window.scrollTo(0, 0);
}
$$("[data-auth]").forEach((button) =>
  button.addEventListener("click", () => showAuth(button.dataset.auth)),
);
$("#authBack").onclick = () => requestedRole ? showRoleLanding() : showLanding();
$("#authBackMobile").onclick = () => requestedRole ? showRoleLanding() : showLanding();
document
  .querySelector('.nav-item[data-view="results"]')
  .insertAdjacentHTML(
    "afterend",
    '<button class="nav-item" data-view="offers"><i>✉</i>Placement offers</button>',
  );
$("#authForm").insertAdjacentHTML("afterend", '<button class="outline full google-login" id="googleLogin" type="button" hidden><svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#4285f4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/><path fill="#34a853" d="M24 44.5c5.5 0 10.1-1.8 13.5-5l-6.6-5.1c-1.8 1.2-4.1 1.9-6.9 1.9-5.3 0-9.7-3.6-11.3-8.3H5.9v5.3A20.4 20.4 0 0 0 24 44.5z"/><path fill="#fbbc05" d="M12.7 28a12.3 12.3 0 0 1 0-8V14.7H5.9a20.5 20.5 0 0 0 0 18.6z"/><path fill="#ea4335" d="M24 11.7c3 0 5.6 1 7.7 3l5.9-5.9A19.6 19.6 0 0 0 24 3.5 20.4 20.4 0 0 0 5.9 14.7l6.8 5.3c1.6-4.7 6-8.3 11.3-8.3z"/></svg><span>Sign in with Google</span></button>');
$("#googleLogin").onclick = async () => {
  try {
    const result = await post("auth/firebase/login", { idToken: await googleIdToken() });
    if (requestedRole && result.user.role !== requestedRole) {
      await post("auth/logout", {});
      throw new Error(`This Google account belongs to the ${roleNames[result.user.role].toLowerCase()} portal.`);
    }
    await loggedIn(result.user);
  } catch (err) { $("#authError").textContent = err.message; }
};
api("auth/firebase/config").then((config) => {
  if (config.enabled) {
    firebaseWebKey = config.apiKey;
    firebaseGoogleReady = Promise.all([
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"),
    ]).then(async ([appSdk, authSdk]) => {
      const app = appSdk.initializeApp({ apiKey: config.apiKey, authDomain: config.authDomain }, "placement-google");
      const auth = authSdk.getAuth(app);
      await authSdk.setPersistence(auth, authSdk.inMemoryPersistence);
      return { auth, signInWithPopup: authSdk.signInWithPopup, GoogleAuthProvider: authSdk.GoogleAuthProvider, signOut: authSdk.signOut };
    });
    firebaseGoogleReady.catch(() => {});
    $("#googleLogin").hidden = false;
  }
}).catch(() => {});
$("#authSwitch").onclick = () => {
  if (needsOfficer) return;
  setAuthMode(!register);
};
$("#forgotPassword").onclick = () => {
  formModal(
    "Reset your password",
    `<p>Enter your account email. If it is registered, we will send a recovery link.</p>${field("email", "Email address", "email", "", "required")}`,
    "Send recovery link",
  );
  bindForm(async (data) => {
    await post("auth/forgot-password", data);
  });
};
$("#authForm").onsubmit = async (e) => {
  e.preventDefault();
  const button = $("#authSubmit");
  button.disabled = true;
  $("#authError").textContent = "";
  try {
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (needsOfficer && register) data.role = "officer";
    else if (register && requestedRole) data.role = requestedRole;
    const result = await post(register ? "auth/register" : "auth/login", data);
    if (!result.user) {
      setAuthMode(false);
      $("#authError").textContent = result.message;
      return;
    }
    if (requestedRole && result.user.role !== requestedRole) {
      await post("auth/logout", {});
      pendingSession = null;
      throw new Error(
        `This is a ${roleNames[result.user.role].toLowerCase()} account. Sign in with a ${roleNames[requestedRole].toLowerCase()} account for this portal.`,
      );
    }
    needsOfficer = false;
    $("#authForm [name=role]").disabled = false;
    $("#authForm [name=role] option[value=officer]").disabled = true;
    $("#authForm [name=role] option[value=officer]").hidden = true;
    $("#setupKeyLabel").hidden = true;
    $("#setupKeyLabel input").required = false;
    $("#setupKeyLabel input").value = "";
    $("#authSwitchText").hidden = false;
    $("#setupNote").hidden = true;
    await loggedIn(result.user);
  } catch (err) {
    $("#authError").textContent = err.message;
  } finally {
    button.disabled = false;
  }
};
$("#signout").onclick = async () => {
  try {
    await post("auth/logout", {});
    if (stream) stream.close();
    user = null;
    pendingSession = null;
    cache = {};
    needsOfficer = false;
    $("#authForm [name=role]").value = "student";
    setAuthMode(false);
    $$(".landing-login").forEach((button) => (button.textContent = "Sign in"));
    if (requestedRole) showRoleLanding(); else showLanding();
  } catch (e) {
    error(e);
  }
};
$("#menuToggle").onclick = () => $("#sidebar").classList.toggle("open");
$("#notificationBtn").onclick = () => setView("notifications");
$("#modalClose").onclick = closeModal;
$("#modalWrap").onclick = (e) => {
  if (e.target === $("#modalWrap")) closeModal();
};
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-view]");
  if (nav && user) {
    setView(nav.dataset.view);
    return;
  }
  const button = e.target.closest("[data-action]");
  if (button)
    action(button.dataset.action, Number(button.dataset.id)).catch(error);
});
document.addEventListener("input", (e) => {
  if (e.target.id !== "driveSearch") return;
  const query = e.target.value.toLowerCase().trim();
  const cards = $$(".drive-card");
  let visible = 0;
  cards.forEach((card) => {
    card.hidden = !card.dataset.search.includes(query);
    if (!card.hidden) visible++;
  });
  const message = $("#driveSearchEmpty");
  if (message) message.hidden = !query || !cards.length || visible > 0;
});
window.addEventListener("popstate", () => location.reload());
(async () => {
  try {
    const setup = await api("auth/setup");
    pdfUploadsEnabled = setup.pdfUploadsEnabled === true;
    needsOfficer = setup.needsOfficer;
    setupKeyRequired = setup.setupKeyRequired;
    $("#setupNote").hidden = !needsOfficer;
    const setupHere =
      needsOfficer && (!requestedRole || requestedRole === "officer");
    const officerOption = $("#authForm [name=role] option[value=officer]");
    officerOption.hidden = !needsOfficer;
    officerOption.disabled = !needsOfficer;
    if (needsOfficer) {
      $("#authForm [name=role]").value = "officer";
      $("#authForm [name=role]").disabled = true;
      setAuthMode(setupHere);
    }
    const session = await api("auth/me");
    if (session.user) {
      pendingSession = session.user;
      $$(".landing-login").forEach(
        (button) => (button.textContent = "Open dashboard"),
      );
    }
    const params = new URLSearchParams(location.hash.slice(1)),
      token = params.get("reset"),
      verify = params.get("verify");
    if (token || verify) history.replaceState(null, "", location.pathname);
    if (requestedRole && !token && !verify) {
      if (session.user && session.user.role === requestedRole)
        await loggedIn(session.user);
      else {
        pendingSession = null;
        showRoleLanding();
        if (session.user)
          $("#authError").textContent =
            `You are signed in as a ${roleNames[session.user.role].toLowerCase()}. Sign in with a ${roleNames[requestedRole].toLowerCase()} account to use this portal.`;
      }
    }
    if (verify) {
      await post("auth/verify-email", { token: verify });
      modal(
        "Email verified",
        "<p>Your email address is verified. Recruiters can sign in after an officer approves their account.</p>",
      );
    }
    if (token) {
      formModal(
        "Choose a new password",
        `<p>Enter a new password for your account.</p>${field("password", "New password", "password", "", 'required minlength="10" autocomplete="new-password"')}`,
        "Reset password",
      );
      bindForm(async (data) => {
        await post("auth/reset-password", { token, password: data.password });
        if (stream) stream.close();
        user = null;
        pendingSession = null;
        cache = {};
        setAuthMode(false);
        showAuth("login");
      });
    }
  } catch (e) {
    $("#authError").textContent =
      e.message || "Unable to connect to the server. Please refresh.";
    if (requestedRole) {
      $("#landing").hidden = true;
      $("#authScreen").hidden = false;
      setAuthMode(false);
      $("#authError").textContent =
        "Unable to connect to the server. Please refresh.";
    }
  }
})();
