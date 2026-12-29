# University Placement Management System

This capstone connects students, placement officers and recruiters. `Frontend/` contains the HTML, CSS and browser JavaScript. `Backend/` contains the Node.js gateway, seven service processes, PostgreSQL database code, tests and deployment templates. The gateway serves the frontend and forwards API requests to the services.

## Choose a portal

- Students use /student to add academic details and a resume link under **My profile**, then check eligibility under **Placement drives**.
- Recruiters use /recruiter to add a company, post a drive, and schedule interviews from **Applications**. On production, an officer must approve the account first.
- Placement officers use /placement to approve recruiters under **Students → Account access** and check placement rates in **Analytics**.

When PDF uploads are off, students can still share a resume link. Check that recruiters can open the link. Offers can be published without a PDF.

## Download and run locally

These steps work with the same commands in Windows PowerShell, macOS Terminal, and Linux shells. You can run the project with your own local PostgreSQL database. You don’t need Aiven, Render, or Firebase accounts.

### 1. Download the project

Open the [GitHub repository](https://github.com/michanagatlavishnu/Wipro-TalentNext-Day-wise-Lab-Practice-Exercises) and choose **Code → Download ZIP**. Extract the ZIP and open a terminal inside the extracted `Capstone_Project` folder. You should see `Backend` and `Frontend` together.

### 2. Install the prerequisites

Install [Node.js](https://nodejs.org/) with npm (Node 24.12 or newer recommended) and [PostgreSQL](https://www.postgresql.org/download/) with the database server and command-line tools. Start PostgreSQL, then run these commands from `Capstone_Project`.

```sh
cd Backend
npm ci
```

### 3. Create a local database

In pgAdmin, connect to your local server, right-click **Databases → Create → Database**, enter `placementhub`, and save. Alternatively, run the command below once. Replace `postgres` with your local PostgreSQL username if it differs.

```sh
createdb -h 127.0.0.1 -U postgres placementhub
```

Create a plain text file named `.env.local` inside `Backend`. On Windows, check that the filename does not end in `.txt`. Copy these settings and replace the username and password with your local PostgreSQL credentials. Use the account that owns the database.

```dotenv
PGHOST=127.0.0.1
PGPORT=5432
PGDATABASE=placementhub
PGUSER=postgres
PGPASSWORD="replace with your local password"
DISABLE_PDF_UPLOADS=1
```

Keep this file private. Git ignores it. Use a fresh terminal with `DATABASE_URL` unset so an existing cloud connection cannot override the local settings. If you’re migrating an existing SQLite database, follow the [import instructions](#move-existing-data-to-aiven-before-deploying) before starting the app.

### 4. Start PlacementHub

Run this command from `Backend` each time you want to start the app.

```sh
node --env-file=.env.local server.js
```

The server creates the tables and serves the frontend automatically. Once it starts, open [PlacementHub](http://127.0.0.1:4173). Keep the terminal open while you use the app. Press **Ctrl+C** to stop it.

- [Students](http://127.0.0.1:4173/student) and [recruiters](http://127.0.0.1:4173/recruiter) can register locally right away.
- To create a [placement officer](http://127.0.0.1:4173/placement), open `Backend/data/officer-registration.key` on your computer and paste its contents into **Officer registration key**. The server generates this private file on first local startup unless you set `OFFICER_REGISTRATION_KEY`.
- If the server reports a connection error, check that PostgreSQL is running and that the host, port, database name, and credentials match your local server.

## Signing in with an existing linked account

The portal uses PlacementHub email and password by default. For integrations that already use Firebase email login, configure the backend as follows. Enable Email/Password in Firebase Authentication, then set `FIREBASE_PROJECT_ID` and `FIREBASE_WEB_API_KEY` on the backend and restart it. The web API key is public configuration, not a service-account private key; restrict its usage in Google Cloud and never commit service-account credentials. Enable the application's domain in Firebase Authentication as required by your verification settings.

Existing Firebase-linked accounts remain linked. The dashboard no longer offers account linking.

### Google sign-in

Enable Google under Firebase Authentication → Sign-in method and configure its support email. In Authentication → Settings → Authorized domains, add `localhost` for local development and your Render hostname for deployment. Set `FIREBASE_PROJECT_ID` and `FIREBASE_WEB_API_KEY`. This setup uses the default `<project-id>.firebaseapp.com` auth domain. Restart the backend after changing configuration.

Google sign-in is available for previously linked accounts. New accounts cannot currently link a Google identity through the dashboard. Existing PlacementHub password login remains available. Pop-ups must be allowed in the browser.

Firebase ID tokens are verified on the backend using the Firebase Admin SDK and the configured project ID. This implementation does not check Firebase token revocation during token exchange and does not provide an unlink feature. Firebase handles its verification emails; the existing notification and PlacementHub password-reset email settings are separate. PostgreSQL stores linked identities, resumes and offer letters.

## Optional fictional case study

To try sample accounts, copy `Backend/.env.local` to `Backend/.env.demo` and add `PG_SCHEMA=demo_placement` on a new line. Stop the app, leave `DATABASE_URL` unset, and run these commands from `Backend`. Run the seed command only once. It refuses to run if the demo schema already contains users.

```sh
node --env-file=.env.demo scripts/seed-case-study.js
node --env-file=.env.demo server.js
```

The fictional accounts are `officer@example.test`, `recruiter@example.test`, `eligible@example.test` (CGPA 8.2) and `ineligible@example.test` (CGPA 6.5). Their local-demo password is `DemoPlacement2026!`. The fictional drive requires CGPA 7.0. These accounts are only created when the seed command is run.

## Tests

Use a local PostgreSQL role with CREATEDB rights, OpenSSL, and matching PostgreSQL client programs on PATH. From `Backend`, with `DATABASE_URL` unset, run `node --env-file=.env.local --test tests/*.test.js` in a Unix-compatible environment. Some test fixtures use Unix sockets. On Windows, use WSL for the full test suite. Tests create and drop randomly named databases. They use local fixtures for SMTP, Firebase identity verification, antivirus and the S3 CLI. PostgreSQL, pg_dump and pg_restore run for real.

## Move existing data to Aiven before deploying

1. Use a dedicated PostgreSQL database. The connecting role needs permission to create a schema and own its tables. All seven services and the gateway share that schema with one connection per process. Allow additional connections for maintenance. Keep production credentials outside Git.
2. Stop writers and keep a separate private backup of the SQLite source including any WAL files. Download the Aiven CA certificate to your computer. In the Backend directory use the following commands in zsh. Paste the private Aiven service URI at the hidden prompt. Use the actual certificate location.

```sh
npm ci
read -rs 'DATABASE_URL?Aiven PostgreSQL URI: '
export DATABASE_URL
export PGSSLROOTCERT="$HOME/Downloads/ca.pem"
export PG_SCHEMA=placement_import
SQLITE_SOURCE=data/placement.sqlite node scripts/import-sqlite-postgres.js
```

3. Check the printed row counts and the commit message. The read-only importer uses a consistent SQLite snapshot and a single PostgreSQL transaction, preserves IDs, password hashes, linked accounts and PDF bytes, then advances the sequences. It also transfers sessions, reset tokens and pending email. Review queued messages before allowing production email delivery. If the source was exposed, invalidate sessions, reset affected credentials and remove stale tokens before going live. Student accounts can sign in without email verification. Recruiters still need officer approval. Firebase-linked identities must still meet Firebase verification requirements.
4. The importer refuses an existing schema. If an earlier startup created one, choose a fresh PG_SCHEMA and use that same value for import, runtime and backup. Never run the importer twice with different schema names unless you intend to create separate copies. For a blank installation skip the import and let server.js initialize the schema. Keep the original SQLite file offline for rollback. It will not receive later PostgreSQL writes.

## Render web service

Commit the source files including Backend/migrations, package-lock.json and Frontend. Exclude data, credentials, dumps and node_modules. Select Node, main, root Capstone_Project, build `npm --prefix Backend ci`, start `npm --prefix Backend start`, and health check `/healthz`. Use one instance. The gateway starts only after successful schema initialization. Add the Aiven CA as a secret file called ca.pem. Set these variables in the Render dashboard.

| Variable | Setting |
|---|---|
| DATABASE_URL | Private PostgreSQL service URI from Aiven |
| PGSSLROOTCERT | /etc/secrets/ca.pem |
| PG_SCHEMA | placement_import or the exact imported schema |
| NODE_ENV | production |
| HOST | 0.0.0.0 |
| PUBLIC_URL | Full HTTPS origin of the service |
| SETUP_KEY and MONITOR_KEY | Two separate random secrets of at least 24 characters each |
| STUDENT_EMAIL_DOMAINS | Comma-separated permitted domains |
| ALERT_EMAIL | Operator address |
| RESEND_API_KEY and EMAIL_FROM | Resend sending key and verified sender |
| OFFSITE_S3_URI | Optional private backup destination for independently managed off-site backups |
| DISABLE_PDF_UPLOADS | 1 on Render without a local scanner. This rejects all new PDF uploads. To enable uploads remove this setting and supply a working CLAMD_SOCKET. |
| FIREBASE_PROJECT_ID and FIREBASE_WEB_API_KEY | Optional Google login configuration above |

The remote database connection verifies the CA and hostname. URI query parameters are ignored. For a TLS error check the CA file and use the hostname from Aiven. For missing tables check the database and schema. After deploy check /healthz, log into the three portals and verify persistence after a restart. The protected /_internal/health endpoint also checks the services, mail queue and recent backup. Run the monitor separately for alerts. Free hosting does not automatically schedule monitoring or backups.

## PostgreSQL backups and disaster recovery

Run the backup job on a separate trusted machine with the same DATABASE_URL, PG_SCHEMA and PGSSLROOTCERT pointing to its local CA. Use pg_dump and pg_restore compatible with the server version and an AWS CLI for uploads. Set BACKUP_DIR to a private directory and OFFSITE_S3_URI to the same destination as the app. For Cloudflare R2 set R2_ENDPOINT=https://ACCOUNT_ID.r2.cloudflarestorage.com, AWS_DEFAULT_REGION=auto, AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY on the backup machine. Use a private bucket with a scoped read/write key. The web service needs no R2 credentials.

Run `npm run backup` from Backend. Schedule it daily on the backup host using the supplied systemd service and timer templates with paths and environment adjusted. Keep the machine online. A run without OFFSITE_S3_URI creates a local dump only. The script reads the archive with pg_restore, downloads the uploaded copy and compares hashes before recording success in PostgreSQL. When OFFSITE_S3_URI is configured, readiness flags a missing or older than 36-hour off-site backup. Aiven backup settings must be checked separately. Configure retention for local files and bucket objects.

To test recovery, download a trusted .dump, set DATABASE_URL to a separate empty PostgreSQL database with the matching CA, and use the original PG_SCHEMA. Run `node scripts/restore.js /absolute/path/backup.dump`. Restore requires the original schema name to be unused and uses a single transaction. Check counts, application status and PDF downloads before switching traffic. This archive includes private documents, credentials and queued mail. Do not send mail from a restore test. PostgreSQL roles and Render secrets are managed separately.
