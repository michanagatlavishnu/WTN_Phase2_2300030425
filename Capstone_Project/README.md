# University Placement Management System

This capstone connects students, placement officers and recruiters. `Frontend/` contains the HTML, CSS and browser JavaScript. `Backend/` contains the Node.js gateway, seven service processes, SQLite database code, tests and deployment templates. The gateway serves the frontend and forwards API requests to the services.

## Run this project

Install Node.js 22.16 or newer. From this folder:

```sh
cd Backend
npm ci
npm start
```

Open http://localhost:4173. Students and recruiters can register without creating an officer first. Student, recruiter and officer pages are at `/student`, `/recruiter` and `/placement`. For local development, the server generates a private officer registration key in `Backend/data/officer-registration.key` if `OFFICER_REGISTRATION_KEY` is not set. Read that file on your own computer and enter its contents on the officer registration form. An existing officer can also create additional officers. The database and key are excluded from Git. Production still requires explicitly configured secrets. No real student records or credentials are included in this repository.

## Optional fictional case study

From `Backend/`, run the following using a **new** directory. The seed refuses to overwrite an existing database:

```sh
DATA_DIR=/tmp/placement-case-study node scripts/seed-case-study.js
DATA_DIR=/tmp/placement-case-study npm start
```

The fictional accounts are `officer@example.test`, `recruiter@example.test`, `eligible@example.test` (CGPA 8.2) and `ineligible@example.test` (CGPA 6.5). Their local-demo password is `DemoPlacement2026!`. The fictional drive requires CGPA 7.0. These accounts are only created when the seed command is run.

## Tests

From `Backend/`, run `npm test`. If another copy of the portal is running on ports 4301–4307, use `SERVICE_PORT_BASE=45001 npm test`. Tests use temporary databases and require OpenSSL and local networking.

## Preparing for Render

The gateway defaults to `127.0.0.1` for local use. Render requires the gateway to bind to `0.0.0.0` and provides the `PORT` environment variable; the project now supports `HOST=0.0.0.0` only when `NODE_ENV=production`. The seven internal service processes remain bound to loopback. Run `npm ci` and `npm start` from `Backend/`, with the repository containing both `Backend/` and `Frontend/`.

Do not deploy this application with development mode exposed publicly. Production startup requires the settings in `Backend/deploy/placementhub.env.example`, including an HTTPS `PUBLIC_URL`, SMTP credentials, a student email domain, officer setup key, monitoring settings, an off-site backup destination and a working local ClamAV socket. The current production setup assumes the scanner and backup infrastructure exist on the same host; a standard Render Node service does not configure those components automatically. It needs additional deployment work and real service credentials before it can be launched safely.

The app currently stores SQLite data and uploaded PDFs on disk. A Render deployment needs a persistent disk mounted at the configured `DATA_DIR`; otherwise restarts or redeploys will remove this data. Render persistent disks require a paid service. A free demonstration must be treated as disposable and must never contain real student records. Existing local data is not uploaded automatically.

## Design and limitations

The services are Auth, Student, Company, Placement, Eligibility, Application and Notification. They are separate Node.js processes but currently share one SQLite database; this is not a React/Spring Boot/PostgreSQL implementation and does not provide independent service-owned databases. Test scores are recorded, not administered as online tests. Email, public HTTPS, external backups and antivirus scanning require separate host configuration. Treat the included deployment files as templates, not proof of a production-ready deployment. Do not commit production credentials, private student data, uploaded resumes or the database.
