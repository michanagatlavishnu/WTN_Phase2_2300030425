# University Placement Management System

This capstone connects students, placement officers and recruiters. `Frontend/` contains the HTML, CSS and browser JavaScript. `Backend/` contains the Node.js gateway, seven service processes, PostgreSQL database code, tests and deployment templates. The gateway serves the frontend and forwards API requests to the services.

## Run on macOS

Install Node.js 22.16 or newer and PostgreSQL with its command-line tools. Start your local PostgreSQL server first. Use an empty database for the first run. To keep your existing data, run the importer before the first startup as shown below. From this folder:

```sh
cd Backend
npm ci
createdb placementhub
export PGDATABASE=placementhub
export PGHOST=/tmp
# Optional, before first startup, if you have a previous database
# SQLITE_SOURCE=data/placement.sqlite node scripts/import-sqlite-postgres.js
npm start
```

Open http://localhost:4173. Students and recruiters can register without creating an officer first. Student, recruiter and officer pages are at `/student`, `/recruiter` and `/placement`. For local development, the server generates a private officer registration key in `Backend/data/officer-registration.key` if `OFFICER_REGISTRATION_KEY` is not set. Read that file on your own computer and enter its contents on the officer registration form. An existing officer can also create additional officers. The database and key are excluded from Git. Production still requires explicitly configured secrets. No real student records or credentials are included in this repository.

## Optional Firebase email login

Firebase email/password login can be added alongside existing PlacementHub accounts. Enable Email/Password in Firebase Authentication, then set `FIREBASE_PROJECT_ID` and `FIREBASE_WEB_API_KEY` on the backend and restart it. The web API key is public configuration, not a service-account private key; restrict its usage in Google Cloud and never commit service-account credentials. Enable the application's domain in Firebase Authentication as required by your verification settings.

Sign in with your existing PlacementHub account, select **Link Firebase login**, and create or sign in to a Firebase email/password account with the same email. Verify the email sent by Firebase, then return and link it. The Firebase email sign-in button is not displayed; use your PlacementHub credentials or a linked Google account to sign in. Linking requires an authenticated PlacementHub session and a verified Firebase identity; a matching email alone does not automatically grant an account or change roles. Existing PlacementHub login and role/approval checks remain active.

### Google sign-in

Enable Google under Firebase Authentication → Sign-in method and configure its support email. In Authentication → Settings → Authorized domains, add `localhost` for local development and your Render hostname for deployment. Set `FIREBASE_PROJECT_ID` and `FIREBASE_WEB_API_KEY`. This setup uses the default `<project-id>.firebaseapp.com` auth domain. Restart the backend after changing configuration.

First sign in to an existing PlacementHub account and select **Link Google account** in the sidebar. Choose a Google account with the same verified email address. Once linked, sign out and use **Sign in with Google** on the appropriate role portal. Google sign-in does not create a PlacementHub account or bypass verification, recruiter approval, or role checks. If the Firebase project already has a separate email/password identity for that email, Google must first be linked to that Firebase identity; this application does not currently provide that Firebase provider-linking operation. Pop-ups must be allowed in the browser.

Firebase ID tokens are verified on the backend using the Firebase Admin SDK and the configured project ID. This implementation does not check Firebase token revocation during token exchange and does not provide an unlink feature. Firebase handles its verification emails; the existing notification and PlacementHub password-reset email settings are separate. PostgreSQL stores linked identities, resumes and offer letters.

## Optional fictional case study

From `Backend/`, run the following in a local PostgreSQL database with DATABASE_URL unset and a dedicated demo schema. The seed refuses to run if users already exist.

```sh
PG_SCHEMA=demo_placement node scripts/seed-case-study.js
PG_SCHEMA=demo_placement npm start
```

The fictional accounts are `officer@example.test`, `recruiter@example.test`, `eligible@example.test` (CGPA 8.2) and `ineligible@example.test` (CGPA 6.5). Their local-demo password is `DemoPlacement2026!`. The fictional drive requires CGPA 7.0. These accounts are only created when the seed command is run.

## Tests

Use a local PostgreSQL role with CREATEDB rights, OpenSSL, and matching PostgreSQL client programs on PATH. From Backend run `env -u DATABASE_URL PGHOST=/tmp npm test` on a Mac with the default Unix socket. Set PGHOST to your socket directory and PGPORT to its port if different. Tests create and drop randomly named databases. They use local fixtures for SMTP, Firebase identity verification, antivirus and the S3 CLI. PostgreSQL, pg_dump and pg_restore run for real.

## Move existing data to Aiven before deploying

1. Use a dedicated PostgreSQL database. The connecting role needs permission to create a schema and own its tables. All seven services and the gateway share that schema with one connection per process. Allow additional connections for maintenance. Keep production credentials outside Git.
2. Stop writers and keep a separate private backup of the SQLite source including any WAL files. Download the Aiven CA certificate to your Mac. In the Backend directory use the following commands in zsh. Paste the private Aiven service URI at the hidden prompt. Use the actual certificate location.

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
