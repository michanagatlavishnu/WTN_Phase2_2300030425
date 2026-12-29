# CampusCore – Render Deployment Feasibility & Guide

> **Deployment Status:** **STOPPED BEFORE PROVISIONING (NO PAID RESOURCES CREATED)**  
> **Feasibility Verdict (Verified December 2026):** A **complete, permanent ₹0 CampusCore microservices deployment on Render** is **NOT technically feasible** with the current 6-Spring-Boot-service + MySQL + Apache Kafka architecture.

---

## 1. Why a Genuine ₹0 Deployment on Render Is Impossible (Verified Dec 2026)

| Blocker | Verified Platform Restriction | Impact on CampusCore |
|---|---|---|
| **Shared Instance Hours** | Render Free provides **750 instance hours/month shared across the entire workspace** | 6 Spring Boot services running continuously require **`6 × 744 = 4,464 hrs/mo`** (~6× over quota; workspace suspends all free services mid-month) |
| **No Private Networking on Free Tier** | Render Free allows only public `web` services and static sites. `pserv` (private services) require paid plans (**\$7/mo+ each**) | `eureka-server`, `auth-service`, `student-service`, `course-service`, and `marks-service` would have to be exposed publicly over the internet just to communicate |
| **512 MB RAM / 0.1 CPU + 15-Min Spin-Down** | Free web services sleep after 15 min idle, take ~60s to wake, and have ephemeral filesystems | Eureka registration, OpenFeign calls, Resilience4J circuit breakers, and Kafka consumer polling suffer timeouts and cascading `503` errors |
| **Free Managed MySQL** | **Aiven Free MySQL** was **permanently retired on December 21, 2026** | **TiDB Cloud Starter** *is* free (5 GiB row storage, 50M RUs/mo, TLS required, MySQL wire-compatible — **caveat:** distributed SQL, so `PREPARE`/`EXECUTE` stored procedures in migrations `001`–`003` may need manual `ALTER TABLE` equivalents) |
| **Free Managed Kafka** | **Upstash Kafka** is **retired**. **Aiven Free Kafka** retires **January 16, 2027**. Confluent & Redpanda offer **30-day credit trials only** | There is no reliable permanent free managed Kafka cluster left for cloud PaaS deployments |

---

## 2. Lowest-Cost Feasible Architectures Compared

| Option | Monthly Cost (Est.) | Architecture Fit | Notes |
|---|---:|---|---|
| **Oracle Cloud Always Free Ampere A1** *(existing setup)* | **₹0 / mo (\$0)** | **Best Fit (Native Docker Compose)** | `2 OCPUs / 12 GB RAM / 50 GB` Ubuntu ARM64, native MySQL 8.0 + Kafka 3.9 KRaft, zero spin-down, full internal network, Caddy HTTPS (`sslip.io` / `duckdns.org`) |
| **Hetzner CX32 / Budget VPS** | **~\$8 / mo (~₹680)** | **Best Paid Simplicity** | `4 vCPU / 8 GB RAM`, runs existing `docker-compose.yml` + `docker-compose.https.yml` unchanged |
| **Render Paid + TiDB Starter + Managed Kafka** | **~\$57–\$92+ / mo (~₹4,800–₹7,800+)** *(or **\$165–\$185+/mo** if Java services need 2 GB Standard instances)* | Moderate (`render.yaml` ready) | 6× Starter `pserv` (`$42/mo`) + Free Frontend (`$0`) + TiDB Starter (`$0`) + Paid Kafka (`$15–$50+/mo` after trial). Note: 512 MB Starter RAM is tight for Spring Boot + Eureka + Kafka client! |

> **Recommendation:** Do **not** pay \$57–\$185+/mo on Render for a Capstone project. Use **Oracle Cloud Always Free Ampere A1 (₹0/mo)** via [Oracle_Cloud_Always_Free_Guide.md](../deploy/oracle/Oracle_Cloud_Always_Free_Guide.md), or a **~\$8/mo Hetzner VPS** if you want instant paid availability.

---

## 3. Prepared Render Blueprint (`render.yaml`) — Ready If You Explicitly Approve Billing

All Render-compatible files are created **without removing** your existing Docker Compose or Oracle Cloud files:

- Blueprint: [`render.yaml`](../render.yaml)
- Render Nginx reverse proxy template (dynamic `${PORT}` + `${API_GATEWAY_URL}`): [`frontend/student-management-app/nginx.render.conf.template`](../frontend/student-management-app/nginx.render.conf.template)
- Render frontend Dockerfile: [`frontend/student-management-app/Dockerfile.render`](../frontend/student-management-app/Dockerfile.render)
- Backend `application.properties` updates (all 6 services, synced to STS):
  - Dynamic Render port binding: `server.port=${PORT:${SERVER_PORT:808x}}`
  - External Kafka TLS/SASL env support (`KAFKA_SECURITY_PROTOCOL`, `KAFKA_SASL_MECHANISM`, `KAFKA_SASL_JAAS_CONFIG`) defaulting to `PLAINTEXT` locally.

### Exact Steps If You Approve Paid Render Deployment

1. **Create External MySQL (TiDB Cloud Starter — Free):**
   - Create a Starter cluster at `https://tidbcloud.com/` (TLS enabled, port `4000`).
   - Create the four schemas: `capstone_authdb`, `capstone_studentdb`, `capstone_coursedb`, `capstone_marksdb`.
   - Record host, user, and password (**never commit them**).
2. **Create External Kafka (Confluent Cloud / Redpanda Trial or Paid Basic):**
   - Create topic: `student-registration-topic`.
   - Generate SASL API key/secret and build `KAFKA_SASL_JAAS_CONFIG`:
     `org.apache.kafka.common.security.plain.PlainLoginModule required username="<KEY>" password="<SECRET>";`
3. **Sync the Repository to GitHub (Approved Folder):**
   - Push changes to `https://github.com/michanagatlavishnu/Wipro-TalentNext-Day-wise-Lab-Practice-Exercises` under `Lab Practice Exercises/Capstone Lab Exercises`.
   - **Important:** Render expects Blueprint files referenced by path. In Render Dashboard → **Blueprints → New Blueprint Instance**, select the repository and set **Blueprint Path** to `Lab Practice Exercises/Capstone Lab Exercises/render.yaml`.
4. **Fill Secret Env Vars (`sync: false`) in Render Dashboard:**
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`
   - `JWT_SECRET` (Base64-encoded 256-bit key: `openssl rand -base64 32`)
   - `CORS_ALLOWED_ORIGINS` (your Render frontend `https://campuscore-frontend.onrender.com` URL)
   - `KAFKA_BOOTSTRAP_SERVERS`, `KAFKA_SASL_JAAS_CONFIG`
   - Confirm `API_GATEWAY_URL` on `campuscore-frontend` starts with **`http://`** (`http://campuscore-api-gateway:8080`).
5. **Apply Additive Migrations (Non-Destructive):**
   - After services start and Hibernate creates base tables, apply columns from `001` → `002` → `003` against TiDB (verify stored-procedure compatibility; run individual `ALTER TABLE ... ADD COLUMN` statements if TiDB rejects dynamic `PREPARE` in a procedure).
6. **Verify Live HTTPS URL & Security:**
   - `GET https://<frontend>.onrender.com/` → `200 OK`
   - `POST https://<frontend>.onrender.com/api/auth/register-student` (`{}`) → `400 Bad Request`
   - Confirm `eureka-server`, `auth-service`, `student-service`, `course-service`, and `marks-service` have **no public URLs**.
   - Test Admin, Faculty, and Student portals, self-registration, approval, faculty creation, profile edits/photos, marks, Kafka notifications, and circuit breaker recovery.

---

## 4. Environment Variables Added for Render / External Providers

| Variable | Local Default | Production / Render Value |
|---|---|---|
| `PORT` | unset (falls back to `SERVER_PORT`) | Assigned by Render (e.g., `10000`, `8080`–`8084`, `8761`) |
| `DB_SSL` | `false` | `true` (required by TiDB Cloud / managed MySQL) |
| `KAFKA_SECURITY_PROTOCOL` | `PLAINTEXT` | `SASL_SSL` |
| `KAFKA_SASL_MECHANISM` | `PLAIN` | `PLAIN` or `SCRAM-SHA-256` |
| `KAFKA_SASL_JAAS_CONFIG` | *(empty)* | SASL JAAS config string (entered securely in dashboard only) |

---

## 5. Known Caveats on Render

- **512 MB Starter RAM Risk:** Spring Boot 4 + Eureka Client + Kafka Client + JPA may hit OOM kills on `512 MB` Starter instances (`JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70.0 -XX:+UseSerialGC"` helps, but `2 GB` Standard instances at `$25/mo` each are safer if load increases).
- **Render Blueprint `fromService`:** Confirm `API_GATEWAY_URL` resolves with `http://` prefix; Render's `property: hostport` returns `hostname:port` without scheme.
- **Stateless JWT Expiry:** Previously issued tokens remain valid until their 1-hour expiry after password change or faculty deactivation.
