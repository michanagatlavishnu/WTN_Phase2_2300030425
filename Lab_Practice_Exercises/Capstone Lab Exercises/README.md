# CampusCore – Student Management System

> **The heart of academic management.**  
> Wipro TalentNext – Java Full Stack Development Capstone Project  
> **Developed by:** Vishnu Michanagatla

![Java 21](https://img.shields.io/badge/Java-21-064E3B?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.1-059669?style=flat-square&logo=springboot&logoColor=white)
![Angular](https://img.shields.io/badge/Angular-22-0D9488?style=flat-square&logo=angular&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8.0-1E293B?style=flat-square&logo=mysql&logoColor=white)
![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-Event%20Streaming-B45309?style=flat-square&logo=apachekafka&logoColor=white)
![Spring Cloud](https://img.shields.io/badge/Spring%20Cloud-Eureka%20%7C%20Gateway%20%7C%20OpenFeign-0F766E?style=flat-square)
![Resilience4J](https://img.shields.io/badge/Resilience4J-Circuit%20Breaker-D4A853?style=flat-square)
![JWT](https://img.shields.io/badge/Security-JWT%20%2B%20BCrypt-064E3B?style=flat-square)

---

## 1. Project Overview

**CampusCore** is a locally executable, full-stack university academic management portal built with **Angular**, **Angular Material**, and **Spring Boot microservices** backed by **MySQL 8.0**. It centralizes student admissions, student records, faculty account administration, course catalogs, academic marks, and asynchronous registration notifications behind a secure **API Gateway** with **JWT authentication** and **role-based access control**.

## 2. Project Objectives

- Provide distinct, role-based portals for **Admin**, **Faculty**, and **Student** users.
- Support **student self-registration** with an administrator **approval/rejection workflow**.
- Enable **administrator-controlled faculty management** with unique faculty IDs and temporary-password change enforcement.
- Maintain isolated **database-per-service** persistence across four MySQL schemas using safe, additive migrations.
- Implement **service discovery** (Eureka), centralized routing (Spring Cloud Gateway), **inter-service REST calls** (OpenFeign), **event-driven notifications** (Apache Kafka), and **fault tolerance** (Resilience4J circuit breakers).
- Deliver a clean, responsive **emerald, teal, ivory, and gold** university portal UI with persisted **light and dark modes**.

## 3. Key Features

- **CampusCore University Theme & Dark Mode:** Deep emerald (`#064E3B`), primary emerald (`#059669`), teal (`#0D9488`), ivory (`#F8FAF9`), and gold (`#D4A853`) palette with saved theme preference (`campuscore-theme`).
- **Authentication & Self-Registration:** Split-screen login with Admin/Faculty/Student role selector cards, password visibility toggle, public student self-registration (`/register`) with strength meter and rate limiting (`10` attempts / `15 min`), and server-enforced `STUDENT` / `PENDING` assignment.
- **Admission Approval Workflow (`/admission-requests`):** Search, filter (`PENDING` / `APPROVED` / `REJECTED` / `ALL`), sort, paginate, idempotent approval (creates/links student record), and rejection with optional reason.
- **Faculty Management & Profile (`/faculty-management`, `/faculty-profile`):** Auto-generated `FAC-1001+` IDs, department & status filtering, edit details, activate/deactivate accounts, mandatory first-login temporary password change, and personal faculty profile editing.
- **Student Management & Functional View Details (`/students`):** Search, department filter, sort, pagination, Admin CRUD + linked login provisioning (`Create Login`), and Faculty **View Details** dialog displaying academic metrics with a `Manage Marks` deep link (private residential fields hidden from faculty).
- **Student Profile (`/student-profile`):** Editable personal details (mobile, DOB, city, address, about me), validated JPEG/PNG/WebP profile photograph upload/replace/remove (`≤ 2 MB`, stored as `MEDIUMBLOB`), live profile completion bar, read-only official academic fields, printable unofficial academic report, and secure **Change Password**.
- **Course & Marks Management (`/courses`, `/marks`):** Full CRUD, search, sorting, pagination, Material edit/delete dialogs, `0–100` marks validation, PASS (`≥ 35`) / FAIL indicators, and score previews.
- **Dashboards & Notifications:** Real backend KPI cards, Pass/Fail donut chart, score distribution, department breakdown, and **Campus Updates** bell (Admin & Faculty) polling Kafka-persisted notifications.

## 4. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Angular 22, TypeScript, Angular Material, RxJS, Angular Router, HttpClient |
| **Backend** | Java 21, Spring Boot 4.2.1, Spring Web MVC, Spring Cloud Gateway (WebFlux), Spring Data JPA, Hibernate, Bean Validation |
| **Microservices** | Netflix Eureka Server, OpenFeign, Spring Cloud LoadBalancer, Resilience4J |
| **Security** | Spring Security, Stateless HS256 JWT (OAuth2 Resource Server), BCrypt Password Hashing, Rate Limiting |
| **Messaging** | Apache Kafka (`student-registration-topic`, `STUDENT_REGISTERED` events) |
| **Database** | MySQL 8.0 (4 independent schemas, idempotent additive SQL migrations) |
| **Testing & Tools** | JUnit 5, Mockito, Spring Boot Test, Maven Wrapper, Postman, Git & GitHub, Spring Tool Suite (STS) |

## 5. System Architecture

![CampusCore Microservices Architecture](Documentation/Capstone_Architecture.png)

```text
Angular Frontend (http://localhost:4201)
        │  (/api/** proxy via proxy.conf.json)
        ▼
API Gateway (8080) ── JWT Validation & Role-Based Access Control
   ├── /api/auth/**     ──► Auth Service (8084)    ──► capstone_authdb (MySQL)
   │                             │ (Admin Bearer JWT forwarding via DiscoveryClient)
   │                             ▼
   ├── /api/students/** ──► Student Service (8081) ──► capstone_studentdb (MySQL)
   │                             │ (@TransactionalEventListener AFTER_COMMIT)
   │                             ▼
   │                        Apache Kafka (9092) [student-registration-topic]
   │                             │
   │                             ▼
   ├── /api/courses/**  ──► Course Service (8082)  ──► capstone_coursedb (MySQL)
   └── /api/marks/**    ──► Marks Service (8083)   ──► capstone_marksdb (MySQL)
                                 └── OpenFeign + Resilience4J ──► Student / Course Services
Eureka Server (8761) ── Service Registry
```

## 6. Roles & Permissions

| Capability | ADMIN | FACULTY | STUDENT |
|---|---|---|---|
| Public student self-registration (`/register`) | — | — | Submits `PENDING` request |
| Approve / reject admission requests | Yes | No | No |
| Provision student login accounts | Yes | No | No |
| Manage faculty accounts (add/edit/activate/deactivate) | Yes | No | No |
| View & edit own faculty profile + change password | — | Yes | — |
| Register / edit / delete students | Yes | No | No |
| View student directory & academic details | Yes | Yes *(no private contact/address)* | Own record only |
| Edit own personal profile, photo & password | — | — | Yes |
| View courses | Yes | Yes | Yes |
| Add / edit / delete courses | Yes | No | No |
| View marks | Yes | Yes | Own marks only |
| Add / edit / delete marks | Yes | Yes | No |
| View Kafka Campus Updates notifications | Yes | Yes | No |

## 7. Microservices & Ports

| Service | Directory | Port | Database |
|---|---|---:|---|
| Angular Frontend | `frontend/student-management-app` | `4201` | — |
| API Gateway | `api-gateway/capstone-api-gateway` | `8080` | — |
| Student Service | `student-service/capstone-student-service` | `8081` | `capstone_studentdb` |
| Course Service | `course-service/capstone-course-service` | `8082` | `capstone_coursedb` |
| Marks Service | `marks-service/capstone-marks-service` | `8083` | `capstone_marksdb` |
| Auth Service | `auth-service/capstone-auth-service` | `8084` | `capstone_authdb` |
| Eureka Server | `eureka-server/capstone-eureka-server` | `8761` | — |
| Apache Kafka | Local broker | `9092` | — |
| MySQL Server | Local MySQL 8.0 | `3306` | All 4 schemas |

## 8. Project Folder Structure

```text
Capstone Lab Exercises/
├── api-gateway/capstone-api-gateway/         # Spring Cloud Gateway, JWT & RBAC (8080)
├── auth-service/capstone-auth-service/       # Auth, Admissions, Faculty & Passwords (8084)
├── course-service/capstone-course-service/   # Course Catalog CRUD (8082)
├── student-service/capstone-student-service/ # Student CRUD, Self-Profile, Photo & Kafka Producer (8081)
├── marks-service/capstone-marks-service/     # Marks CRUD, OpenFeign, Resilience4J & Kafka Consumer (8083)
├── eureka-server/capstone-eureka-server/     # Service Discovery Registry (8761)
├── frontend/student-management-app/          # Angular 22 + Angular Material Portal (4201)
├── Database/
│   ├── database_setup.sql                    # Fresh MySQL database creation script
│   └── migrations/
│       ├── 001_campuscore_admission_workflow.sql
│       ├── 002_campuscore_student_profile_and_security.sql
│       └── 003_campuscore_faculty_management.sql
├── Documentation/
│   ├── Capstone_Architecture.png
│   ├── Project_Documentation.md
│   └── Project_Planning.md
├── Postman/
│   └── Student_Management.postman_collection.json
├── Screenshots/
│   ├── 01_*.png ... 60_*.png
│   └── Screenshot_Index.md
├── .env.example                              # Local environment variable template (no secrets)
├── .gitignore
└── README.md
```

## 9. Software Prerequisites

- **Java JDK 21** (Eclipse Temurin / OpenJDK 21)
- **Maven** (bundled via `mvnw.cmd` in each backend module)
- **Node.js 20+ / 22+** and **npm**
- **Angular CLI** (`npm install -g @angular/cli` or use `npx ng`)
- **MySQL Server 8.0** (running on port `3306`) & **MySQL Workbench**
- **Apache Kafka** (local broker on port `9092`)
- **Spring Tool Suite 4 (STS)** (recommended for running the Spring Boot microservices)
- **Postman** (optional, for API testing)

## 10. MySQL Database Setup & Migrations

1. Open **MySQL Workbench** and execute [`Database/database_setup.sql`](Database/database_setup.sql) to create all four schemas:
   - `capstone_authdb`
   - `capstone_studentdb`
   - `capstone_coursedb`
   - `capstone_marksdb`
2. Start the backend services once so Hibernate creates base tables (`DDL_AUTO=update`).
3. Run the three **additive, idempotent** migration scripts in order (safe for existing records; never drops or truncates tables):
   1. [`Database/migrations/001_campuscore_admission_workflow.sql`](Database/migrations/001_campuscore_admission_workflow.sql) — adds `account_status`, `full_name`, `email` (unique), `department`, `created_at`, `reviewed_at`, `reviewed_by`, `rejection_reason` to `capstone_authdb.users`.
   2. [`Database/migrations/002_campuscore_student_profile_and_security.sql`](Database/migrations/002_campuscore_student_profile_and_security.sql) — adds personal profile & `MEDIUMBLOB` photo columns to `capstone_studentdb.students` and `password_changed_at` to `capstone_authdb.users`.
   3. [`Database/migrations/003_campuscore_faculty_management.sql`](Database/migrations/003_campuscore_faculty_management.sql) — adds unique `faculty_id`, `mobile_number`, `designation`, and `must_change_password` to `capstone_authdb.users`.

## 11. Secure Environment Variable Configuration

All sensitive values are supplied via environment variables — **never hardcoded in source code or committed to Git**. See [`.env.example`](.env.example) for the complete reference.

| Variable | Required | Default | Description |
|---|---|---|---|
| `DB_PASSWORD` | **Yes** | — | Your local MySQL password |
| `JWT_SECRET` | **Yes** | — | Base64-encoded 256-bit HS256 signing key (must be identical across Auth, Student, Course, Marks, and Gateway) |
| `DB_HOST` | No | `localhost` | MySQL host |
| `DB_PORT` | No | `3306` | MySQL port |
| `DB_USER` | No | `root` | MySQL username |
| `JWT_EXPIRATION_MS` | No | `3600000` | JWT expiration (1 hour) |
| `EUREKA_URL` | No | `http://localhost:8761/eureka/` | Eureka server registration URL |
| `KAFKA_BOOTSTRAP_SERVERS` | No | `localhost:9092` | Local Apache Kafka broker address |
| `CORS_ALLOWED_ORIGINS` | No | `http://localhost:4200,http://localhost:4201` | Allowed frontend origins |
| `SEED_ENABLED` | No | `false` | Optional demo seeding flag (leave `false` when using existing accounts) |

Generate a strong `JWT_SECRET` in PowerShell or Git Bash:

```bash
openssl rand -base64 32
```

In **Spring Tool Suite (STS)**: *Run → Run Configurations → Spring Boot App → `<service>` → Environment tab* → add `DB_PASSWORD` and `JWT_SECRET`.

## 12. Complete Local Startup Instructions (Windows / STS / Angular CLI)

Start the components in the following order:

1. **MySQL Server (Port `3306`):**  
   Start the Windows service (`MySQL80`) via `services.msc` or PowerShell (Administrator):
   ```powershell
   Start-Service MySQL80
   ```
2. **Apache Kafka (Port `9092`):**  
   From your local Kafka installation directory (KRaft mode):
   ```powershell
   .\bin\windows\kafka-server-start.bat .\config\kraft\server.properties
   ```
   Ensure topic `student-registration-topic` exists (or auto-creation is enabled).
3. **Eureka Server (Port `8761`):**  
   Run `capstone-eureka-server` in STS (or `.\mvnw.cmd spring-boot:run`). Verify at `http://localhost:8761`.
4. **Auth Service (Port `8084`):**  
   Run `capstone-auth-service` in STS with `DB_PASSWORD` and `JWT_SECRET` set.
5. **Student Service (Port `8081`):**  
   Run `capstone-student-service` in STS with `DB_PASSWORD` and `JWT_SECRET` set.
6. **Course Service (Port `8082`):**  
   Run `capstone-course-service` in STS with `DB_PASSWORD` and `JWT_SECRET` set.
7. **Marks Service (Port `8083`):**  
   Run `capstone-marks-service` in STS with `DB_PASSWORD` and `JWT_SECRET` set.
8. **API Gateway (Port `8080`):**  
   Run `capstone-api-gateway` in STS with `JWT_SECRET` set. Wait until all 5 services (`API-GATEWAY`, `AUTH-SERVICE`, `COURSE-SERVICE`, `MARKS-SERVICE`, `STUDENT-SERVICE`) appear as `UP` at `http://localhost:8761`.
9. **Angular Frontend (Port `4201`):**
   ```powershell
   cd frontend/student-management-app
   npm install
   npx ng serve --port 4201 --proxy-config proxy.conf.json
   ```

Open the application in your browser at: **`http://localhost:4201`**

*(Angular's `proxy.conf.json` forwards `/api/**` requests transparently to `http://localhost:8080`.)*

## 13. REST API Endpoint Summary

All client requests pass through the API Gateway at `http://localhost:8080`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticate active/approved account and issue JWT |
| `POST` | `/api/auth/register-student` | Public *(rate limited)* | Submit self-registration (`STUDENT`, `PENDING`) |
| `POST` | `/api/auth/change-password` | Authenticated | Change own password (verifies current BCrypt hash) |
| `GET` | `/api/auth/admission-requests` | `ADMIN` | List admission requests (`?status=&search=`) |
| `GET` | `/api/auth/admission-requests/summary` | `ADMIN` | Pending / approved / rejected / total counts |
| `POST` | `/api/auth/admission-requests/{userId}/approve` | `ADMIN` | Idempotent approval & linked student creation |
| `POST` | `/api/auth/admission-requests/{userId}/reject` | `ADMIN` | Reject request with optional reason |
| `POST` | `/api/auth/student-accounts` | `ADMIN` | Provision linked login account for existing student |
| `GET` | `/api/auth/student-accounts/student-ids` | `ADMIN` | List student IDs with linked active accounts |
| `GET/POST/PUT` | `/api/auth/faculty`, `/{userId}` | `ADMIN` | List, view, create (`FAC-XXXX`), update faculty |
| `PATCH` | `/api/auth/faculty/{userId}/status` | `ADMIN` | Activate / deactivate faculty account |
| `GET/PATCH` | `/api/auth/faculty/me` | `FACULTY` | View/update own faculty name & mobile |
| `GET/POST/PUT/DELETE` | `/api/students`, `/{id}` | `ADMIN` *(write)*, `FACULTY` *(read)* | Student directory CRUD (`@JsonIgnore` on private fields) |
| `GET/PATCH` | `/api/students/me` | `STUDENT` | View/update permitted own profile fields |
| `POST/GET/DELETE` | `/api/students/me/photo` | `STUDENT` | Upload/replace/fetch/remove profile photo (`≤ 2 MB`) |
| `GET` | `/api/students/{id}/photo` | `ADMIN`, `FACULTY`, owning `STUDENT` | Authorized profile photo read (`nosniff`) |
| `GET/POST/PUT/DELETE` | `/api/courses`, `/{id}` | All read / `ADMIN` write | Course catalog management |
| `GET/POST/PUT/DELETE` | `/api/marks`, `/{id}` | `ADMIN`, `FACULTY` | Marks CRUD (`0–100`, PASS `≥ 35`) |
| `GET` | `/api/marks/student/{studentId}` | `ADMIN`, `FACULTY`, owning `STUDENT` | Student academic results |
| `GET` | `/api/marks/details/{id}` | `ADMIN`, `FACULTY` | Joined details via OpenFeign + Resilience4J |
| `GET` | `/api/marks/notifications` | `ADMIN`, `FACULTY` | Kafka-persisted registration notifications |

See [`Documentation/Project_Documentation.md`](Documentation/Project_Documentation.md) and [`Screenshots/56_CampusCore_API_Documentation.png`](Screenshots/56_CampusCore_API_Documentation.png) for the full API reference.

## 14. Kafka Event-Driven Notification Workflow

- **Producer:** `student-service` (`StudentEventProducer`) publishes `STUDENT_REGISTERED` events to **`student-registration-topic`** strictly inside `@TransactionalEventListener(AFTER_COMMIT)` after a new student record commits.
- **Consumer:** `marks-service` (`StudentEventConsumer`) listens with group `capstone-marks-notification-group`, applies an idempotency check (`existsByStudentIdAndEventType`), and persists notifications in `capstone_marksdb.notifications`.
- **UI Delivery:** Admin and Faculty headers periodically poll `GET /api/marks/notifications` and display timestamped **Campus Updates** (no fake or static alerts; no passwords or sensitive data included in events).

## 15. Eureka Service Discovery & API Gateway

- **Eureka Server (`8761`)** provides dynamic registration and lookup for `API-GATEWAY`, `AUTH-SERVICE`, `STUDENT-SERVICE`, `COURSE-SERVICE`, and `MARKS-SERVICE`.
- **API Gateway (`8080`)** routes `/api/auth/**`, `/api/students/**`, `/api/courses/**`, and `/api/marks/**` using `lb://<service-name>` load-balanced URIs, validates JWT signatures centrally, enforces route-level RBAC before forwarding, and exposes only `/actuator/health` (`show-details=never`).

## 16. OpenFeign & Resilience4J Circuit Breaker

- `marks-service` calls `student-service` and `course-service` declaratively through **OpenFeign** (3 s connect timeout, 5 s read timeout).
- `ResilientClientService` wraps remote calls with **Resilience4J** circuit breakers (`slidingWindowSize=5`, `minimumNumberOfCalls=3`, `failureRateThreshold=50%`, `waitDurationInOpenState=15s`, ignoring expected `404 Not Found` errors).
- When a downstream service is unreachable, calls fail gracefully with HTTP `503 Service Unavailable` and automatically recover once the service returns.

## 17. JWT Authentication & Security

- **BCrypt** password hashing for all users; plaintext passwords are never stored, logged, or serialized.
- **Stateless HS256 JWT** issued by `auth-service` containing `role` and `studentId` claims, validated independently by the API Gateway and backend resource servers.
- **Self-Registration Hardening:** Server ignores any injected role/status/studentId fields, enforces `STUDENT` + `PENDING`, and rate-limits submissions (`10 / 15 min` per IP → HTTP `429`).
- **Pending/Rejected/Inactive Blocking:** Password is verified first (prevents username enumeration), then returns HTTP `403` for `PENDING`, `REJECTED`, or `INACTIVE` accounts.
- **Ownership & Privacy:** Students access only their own profile and marks via JWT `studentId` claim; faculty cannot read residential address, DOB, mobile number, or about-me fields on student directory endpoints.
- **Known Limitation:** Stateless JWTs remain cryptographically valid until their 1-hour expiry after a password change or faculty deactivation; new logins with old credentials or deactivated accounts are blocked immediately.

## 18. Application Screenshots

All **60 verified screenshots (`01`–`60`)** are indexed in [`Screenshots/Screenshot_Index.md`](Screenshots/Screenshot_Index.md).

| Login Page (CampusCore) | Admin Dashboard |
| :---: | :---: |
| ![Login Page](Screenshots/26_Angular_Login_Page.png) | ![Admin Dashboard](Screenshots/27_Admin_Dashboard.png) |

| Student Management & Update | Faculty Dashboard |
| :---: | :---: |
| ![Student Update Success](Screenshots/31_Student_Update_Success.png) | ![Faculty Dashboard](Screenshots/38_Faculty_Dashboard.png) |

| Faculty Student View Details | Student Profile |
| :---: | :---: |
| ![Faculty View Details](Screenshots/39_Faculty_View_Only.png) | ![Student Profile](Screenshots/37_Student_Profile.png) |

| Eureka Service Registry (All 5 Services UP) | REST API Documentation |
| :---: | :---: |
| ![Eureka Registry](Screenshots/13_Eureka_Service_Registration.png) | ![API Documentation](Screenshots/56_CampusCore_API_Documentation.png) |

## 19. Testing & Validation

- **Unit Tests (JUnit 5 + Mockito):**
  - `capstone-auth-service`: `AuthServiceTest` (**15 tests** — self-registration, duplicate checks, rate limiter, approval idempotency, login blocking, faculty provisioning, password change)
  - `capstone-student-service`: `StudentServiceTest` (**10 tests** — CRUD, duplicate email, self-profile protection, photo validation & deletion)
  - `capstone-marks-service`: `MarksServiceTest` (**10 tests**) & `ResilientClientServiceTest` (**6 tests** — circuit breaker open/fallback/recovery)
- **Compilation Checks:** `capstone-eureka-server`, `capstone-api-gateway`, `capstone-course-service` (`mvnw test-compile`)
- **Frontend Production Build:** `npm run build` inside `frontend/student-management-app` (`0` errors)
- **Manual API Testing:** [`Postman/Student_Management.postman_collection.json`](Postman/Student_Management.postman_collection.json) covering auth, admission approval, faculty, student profile, CRUD, and notifications (no hardcoded credentials).

```powershell
# Run Angular production build
cd frontend/student-management-app
npm run build

# Run backend unit tests (with JAVA_HOME pointing to JDK 21)
cd ../../auth-service/capstone-auth-service
.\mvnw.cmd test -Dtest=AuthServiceTest
```

## 20. Project Documentation & Postman Collection

- **Detailed Documentation:** [`Documentation/Project_Documentation.md`](Documentation/Project_Documentation.md)
- **Project Plan:** [`Documentation/Project_Planning.md`](Documentation/Project_Planning.md)
- **Architecture Diagram:** [`Documentation/Capstone_Architecture.png`](Documentation/Capstone_Architecture.png)
- **Frontend Guide:** [`frontend/student-management-app/README.md`](frontend/student-management-app/README.md)
- **Postman Collection:** [`Postman/Student_Management.postman_collection.json`](Postman/Student_Management.postman_collection.json)
- **Screenshot Index:** [`Screenshots/Screenshot_Index.md`](Screenshots/Screenshot_Index.md)

## 21. Conclusion

CampusCore demonstrates a complete, locally executable Java full-stack microservices architecture integrating Angular Material UI design, secure JWT authentication and RBAC, database-per-service MySQL persistence, safe additive migrations, asynchronous Apache Kafka notifications, Eureka service discovery, API Gateway routing, OpenFeign communication, and Resilience4J circuit breakers.

## 22. Developer Information

- **Name:** Vishnu Michanagatla
- **Program:** Wipro TalentNext – Java Full Stack Development Capstone Project
- **Repository:** [Wipro-TalentNext-Day-wise-Lab-Practice-Exercises](https://github.com/michanagatlavishnu/Wipro-TalentNext-Day-wise-Lab-Practice-Exercises)
- **Application URL (Local):** `http://localhost:4201`
