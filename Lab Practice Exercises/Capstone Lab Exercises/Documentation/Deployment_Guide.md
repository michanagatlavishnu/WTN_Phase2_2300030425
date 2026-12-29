# CampusCore – Production Deployment Guide

> **Status:** Deployment artifacts, environment-based configs, multi-stage Dockerfiles, Docker Compose stack, Nginx reverse proxy, optional Caddy HTTPS configuration, and fresh-DB initialization scripts are **complete and verified for syntax/build compatibility**.  
> **Live Website URL:** *Not yet provisioned* — Docker Desktop, cloud CLIs (`aws`/`gcloud`/`az`/`oci`/`railway`/`render`), and an authorized cloud account are not installed on this machine. No chargeable cloud resources were provisioned.

---

## 1. Deployment Architecture

```text
Internet (HTTPS :443 / HTTP :80)
        │
        ▼
  [ Caddy 2 (optional TLS) ] ── auto Let's Encrypt certificate (docker-compose.https.yml)
        │ (internal Docker bridge network: campuscore-net)
        ▼
  [ Nginx + Angular SPA ] ── static assets + same-origin proxy /api/**
        │                     client_max_body_size 4m (for 2 MB profile photos)
        ▼
  [ API Gateway :8080 ] ── HS256 JWT Resource Server + RBAC + env CORS
   ├── /api/auth/**     ──► auth-service:8084    ──► mysql:3306 / capstone_authdb
   ├── /api/students/** ──► student-service:8081 ──► mysql:3306 / capstone_studentdb
   │                               │ (AFTER_COMMIT)
   │                               ▼
   │                         kafka:9092 (KRaft) [student-registration-topic]
   │                               │
   ├── /api/courses/**  ──► course-service:8082  ──► mysql:3306 / capstone_coursedb
   └── /api/marks/**    ──► marks-service:8083   ──► mysql:3306 / capstone_marksdb
                                   └── OpenFeign + Resilience4J

  [ Eureka Server :8761 ] ── internal service discovery ONLY (not exposed publicly)
```

**Public Exposure:** ONLY ports `80` (HTTP) and `443` (HTTPS, with Caddy). MySQL (`3306`), Kafka (`9092`), Eureka (`8761`), API Gateway (`8080`), and all four business microservices stay **strictly inside `campuscore-net`**.

**Profile Photo Persistence:** Uploaded student photographs (JPEG/PNG/WebP, max 2 MB) are stored as `MEDIUMBLOB` inside `capstone_studentdb.students`, which persists automatically inside the named `mysql-data` Docker volume across container restarts and redeployments.

---

## 2. Cloud Platform Evaluation & Cost Comparison

CampusCore runs **9 containers** (`mysql`, `kafka`, `eureka-server`, `auth-service`, `student-service`, `course-service`, `marks-service`, `api-gateway`, `frontend`, + optional `caddy`). Sum of configured `mem_limit` values is **~4.8 GB** (with OS headroom, recommend **8 GB RAM / 2–4 vCPU** and **40+ GB SSD**).

| Platform | Recommended Sizing | Est. Monthly Cost (USD) | Docker Compose Fit | Recommendation |
|---|---|---:|---|---|
| **Oracle Cloud (OCI) — Always Free Ampere A1** | **2 OCPUs ARM64, 12 GB RAM**, 50 GB boot volume *(max Always Free cap as of mid-2026)* | **\$0 / mo (₹0)** *(Always Free tier)* | Excellent (full VM) | **Selected ₹0 Option** *(card verification; subject to AD capacity)* |
| **DigitalOcean Droplet / Hetzner Cloud VPS** | 4 vCPU, 8 GB RAM, 80–160 GB SSD | **~\$8–\$48 / mo** *(Hetzner CX32 ~\$8; DO ~\$48)* | Excellent (full VM) | **Best Paid Simplicity** |
| **AWS EC2 (`t3.large`)** | 2 vCPU, 8 GB RAM, 50 GB gp3 EBS | **~\$65–\$75 / mo** *(on-demand; less with Savings Plan or Free Tier `t3.micro` too small for all 9 containers)* | Excellent (full VM) | Good for enterprise AWS accounts |
| **Railway** | 9 separate services + managed MySQL + Kafka | **~\$35–\$70 / mo** *(usage-based)* | Moderate (needs per-service templates & private networking setup) | Viable, higher cost than a single VM |
| **Render** | 6× Starter `pserv` (`$42/mo`) + Free Frontend (`$0`) + TiDB Starter (`$0`) + Paid Kafka (`$15–$50+/mo` after trial) | **~\$57–\$92+ / mo** *(up to \$165+/mo if Java needs 2 GB RAM)* | Blueprint ready ([Render_Deployment_Guide.md](Render_Deployment_Guide.md)) | **Not feasible at ₹0** (750 shared hrs, no free private network, Aiven free Kafka retiring Jan 2027) |

> **Recommended Path:** Deploy on an **Oracle Cloud Always Free Ampere A1 VM** (\$0/mo) or a **Hetzner / DigitalOcean 8 GB Ubuntu 24.04 VPS** using `docker-compose.yml` + `docker-compose.https.yml` (automatic Let's Encrypt HTTPS via Caddy).

*Note on ARM64 images:* All selected base images (`mysql:8.0`, `apache/kafka:3.9.0`, `eclipse-temurin:21-*-alpine`, `node:22-alpine`, `nginx:1.27-alpine`, `caddy:2-alpine`) publish multi-arch `linux/amd64` and `linux/arm64` manifests.

---

## 3. Container Inventory & Resource Limits

| Service | Base / Build Image | Internal Port | Host Port | Memory Limit | Health Check |
|---|---|---:|---:|---:|---|
| `mysql` | `mysql:8.0` | `3306` | *none* | `1024m` | `mysqladmin ping` |
| `kafka` | `apache/kafka:3.9.0` (KRaft) | `9092` | *none* | `768m` | `kafka-broker-api-versions.sh` |
| `eureka-server` | `eclipse-temurin:21-jre-alpine` | `8761` | *none* | `384m` | `curl /eureka/apps` |
| `auth-service` | `eclipse-temurin:21-jre-alpine` | `8084` | *none* | `512m` | `nc -z 127.0.0.1 8084` |
| `student-service` | `eclipse-temurin:21-jre-alpine` | `8081` | *none* | `512m` | `nc -z 127.0.0.1 8081` |
| `course-service` | `eclipse-temurin:21-jre-alpine` | `8082` | *none* | `448m` | `nc -z 127.0.0.1 8082` |
| `marks-service` | `eclipse-temurin:21-jre-alpine` | `8083` | *none* | `512m` | `nc -z 127.0.0.1 8083` |
| `api-gateway` | `eclipse-temurin:21-jre-alpine` | `8080` | *none* | `448m` | `curl /actuator/health` (`UP`) |
| `frontend` | `nginx:1.27-alpine` | `80` | `${HTTP_PORT:-80}` *(or none w/ Caddy)* | `128m` | `wget /healthz` |
| `caddy` *(HTTPS)* | `caddy:2-alpine` | `80`, `443` | `80`, `443` | `128m` | TLS automatic |

---

## 4. Environment Variables (Names Only — Never Commit Values)

Template: [`.env.example`](../.env.example)

| Variable | Purpose |
|---|---|
| `HTTP_PORT` | Edge HTTP port for local/staging mode (default `80`) |
| `DOMAIN_NAME` | Public domain for Caddy Let's Encrypt TLS |
| `ACME_EMAIL` | Email for Let's Encrypt renewal notices |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins (same-origin Nginx proxy matches your public URL) |
| `DB_ROOT_PASSWORD` | Strong MySQL root password (used for init/migrations/backups only) |
| `DB_USER` | Least-privilege app MySQL user (`campuscore_app`) |
| `DB_PASSWORD` | Strong password for `campuscore_app` |
| `JWT_SECRET` | Base64-encoded 256-bit HS256 secret (`openssl rand -base64 32`) |
| `JWT_EXPIRATION_MS` | Token lifetime in ms (default `3600000` = 1 hour) |
| `DDL_AUTO` | Hibernate mode (`update` on initial bootstrap, switch to `validate` afterward) |
| `SEED_ENABLED` | Keep `false` in production (disables demo account seeding) |
| `DEMO_PASSWORD` | Leave blank in production |

---

## 5. Fresh Deployment Commands

### A. Local Docker Compose Verification (once Docker Desktop is installed)

```bash
cp .env.example .env
# Edit .env with generated secrets (do NOT commit .env)
docker compose up -d --build
docker compose ps
bash deploy/mysql/apply_migrations.sh
# Open http://localhost (or http://localhost:<HTTP_PORT>)
```

### B. Production Cloud VM Deployment (Ubuntu 24.04 + HTTPS)

```bash
# 1. Install Docker Engine + Compose plugin on the VM
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker "$USER"

# 2. Point your DNS A record for DOMAIN_NAME to the VM public IP
# 3. Allow ONLY TCP 22 (SSH), 80 (HTTP), 443 (HTTPS) in firewall / security group

# 4. Clone repository and enter Capstone folder
cd "Wipro-TalentNext-Day-wise-Lab-Practice-Exercises/Lab Practice Exercises/Capstone Lab Exercises"

# 5. Create .env with strong unique secrets
cp .env.example .env
openssl rand -base64 24   # use for DB_ROOT_PASSWORD & DB_PASSWORD (two unique values)
openssl rand -base64 32   # use for JWT_SECRET
nano .env

# 6. Build and launch stack with Caddy HTTPS
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build

# 7. Verify all services report healthy
docker compose -f docker-compose.yml -f docker-compose.https.yml ps

# 8. Apply idempotent migrations 001 -> 002 -> 003 (after backend boot creates base tables)
bash deploy/mysql/apply_migrations.sh

# 9. Verify HTTPS and health
curl -I https://YOUR_DOMAIN/
curl -sf https://YOUR_DOMAIN/api/auth/register-student -H "Content-Type: application/json" -d "{}"
# Expected: HTTP 400 validation error (confirms Nginx -> Gateway -> Auth Service routing)
```

---

## 6. Database Initialization & Safe Migrations

1. On a **fresh empty** `mysql-data` volume, [`deploy/mysql/init/00_init_databases.sql`](../deploy/mysql/init/00_init_databases.sql) automatically creates all four UTF8MB4 databases (`capstone_authdb`, `capstone_studentdb`, `capstone_coursedb`, `capstone_marksdb`) and grants least-privilege access to `campuscore_app`.
2. After the Spring Boot services boot once and Hibernate creates base tables, run [`deploy/mysql/apply_migrations.sh`](../deploy/mysql/apply_migrations.sh) to apply `001`, `002`, and `003` safely and idempotently in order.
3. No script drops, truncates, or resets any existing table or record.
4. For production hardening after initial bootstrap, set `DDL_AUTO=validate` in `.env` and restart the four DB-backed services.

---

## 7. Backup, Recovery & Redeployment

### Backup all 4 databases

```bash
source .env
mkdir -p backups
docker compose exec -T mysql mysqldump -u root -p"${DB_ROOT_PASSWORD}" \
  --single-transaction --routines --triggers \
  --databases capstone_authdb capstone_studentdb capstone_coursedb capstone_marksdb \
  | gzip > "backups/campuscore_$(date +%Y%m%d_%H%M%S).sql.gz"
```

### Restore from backup

```bash
source .env
gunzip -c backups/campuscore_YYYYMMDD_HHMMSS.sql.gz \
  | docker compose exec -T mysql mysql -u root -p"${DB_ROOT_PASSWORD}"
```

### Zero-drama redeployment (preserves `mysql-data` and `kafka-data`)

```bash
git pull origin main
docker compose -f docker-compose.yml -f docker-compose.https.yml up -d --build
bash deploy/mysql/apply_migrations.sh   # idempotent; safe to re-run
docker image prune -f
```

---

## 8. Actual Verification Results vs Pending Blockers

| Check | Status | Notes |
|---|---|---|
| Hardcoded `localhost` removed / env-parameterized across all 6 services | **Done** | Local defaults preserved; STS workspace synced |
| Production CORS env-parameterized (`CORS_ALLOWED_ORIGINS`) & `PATCH` fixed | **Done** | Duplicate `corsConfigurationSource` removed in `api-gateway` |
| Demo account seeding disabled by default | **Done** | `SEED_ENABLED` defaults to `false` |
| Profile photo persistence across restarts | **Done** | Stored as `MEDIUMBLOB` in `mysql-data` volume |
| 7 multi-stage Dockerfiles + 7 `.dockerignore` files | **Done** | Java 21 / Node 22 / Nginx 1.27 Alpine, non-root backend users |
| `docker-compose.yml` YAML validation | **Done** | `PyYAML` `safe_load` passed |
| Maven builds & unit tests across all 6 services | **Verified** | See final run summary in report |
| Angular production build (`npm run build`) | **Verified** | `0` errors |
| Local `docker compose up` runtime verification | **Blocked** | `docker` CLI / Docker Desktop not installed on this Windows host |
| Cloud VM provisioning & live HTTPS verification | **Blocked** | No cloud CLI (`aws`/`gcloud`/`az`/`oci`/`railway`/`render`) or authorized cloud account configured |
| Deployment screenshots (`Screenshots/Deployment/`) | **Pending** | Capture once Docker Compose / cloud VM is live |

---

## 9. Known Limitations

- **Stateless JWT expiry:** Previously issued tokens remain cryptographically valid until their 1-hour expiry after password change or faculty deactivation; new logins with old credentials or deactivated accounts are rejected immediately.
- **Single-node Kafka & MySQL:** Suitable for Capstone demonstration and small university deployments; high-availability production requires managed multi-AZ MySQL and a multi-broker Kafka cluster.
- **First-admin bootstrap:** With `SEED_ENABLED=false` in production, insert the initial BCrypt-hashed `ADMIN` user securely via SQL (never commit plaintext credentials).
