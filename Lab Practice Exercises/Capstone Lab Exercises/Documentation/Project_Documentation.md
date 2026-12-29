# CampusCore – Student Management System
## Wipro TalentNext Capstone Project Documentation

> **Tagline:** *The heart of academic management.*

### 1. Project Title
**CampusCore** – Student Management System Using Java Full Stack Microservices

### 2. Developed By
Vishnu Michanagatla

### 3. Problem Statement
Manual management of student records, admissions, courses, and academic marks can result in data duplication, unauthorized access, and inefficient administration. CampusCore provides a centralized university portal built on a distributed Spring Boot microservices architecture with an Angular frontend.

### 4. Key Objectives & Capabilities
- Student self-registration with administrator approval workflow.
- Direct administrator student registration and optional linked login account provisioning.
- Course catalog and academic marks management (0–100 scale, passing threshold 35).
- Secure role-based access control (`ADMIN`, `FACULTY`, `STUDENT`).
- Service discovery with Netflix Eureka and centralized routing via Spring Cloud Gateway.
- Asynchronous event-driven student registration notifications via Apache Kafka.
- Fault-tolerant inter-service calls protected by Resilience4J circuit breakers.

### 5. System Architecture

![Architecture Diagram](Capstone_Architecture.png)

```
Angular Frontend (4201)
        │  (/api/** proxy)
        ▼
API Gateway (8080) ── JWT Validation & RBAC
   ├── /api/auth/**     ──► Auth Service (8084)    ──► capstone_authdb (MySQL)
   │                             │ (Admin Bearer JWT forwarding via DiscoveryClient)
   │                             ▼
   ├── /api/students/** ──► Student Service (8081) ──► capstone_studentdb (MySQL)
   │                             │ (AFTER_COMMIT event)
   │                             ▼
   │                        Apache Kafka (9092) [student-registration-topic]
   │                             │
   │                             ▼
   ├── /api/courses/**  ──► Course Service (8082)  ──► capstone_coursedb (MySQL)
   └── /api/marks/**    ──► Marks Service (8083)   ──► capstone_marksdb (MySQL)
                                 └── OpenFeign + Resilience4J ──► Student / Course Services
Eureka Server (8761) ── Service Registry
```

### 6. Frontend Modules
- **Login** (`/login`) — Role selection (`Admin`, `Faculty`, `Student`), password visibility, error handling, link to Student Self-Registration.
- **Student Self-Registration** (`/register`) — Public registration form with password strength indicator and pending-approval confirmation.
- **Dashboard** (`/dashboard`) — Role-specific KPI cards, Pass/Fail donut chart, score distribution, pending admissions (Admin), and quick links.
- **Admission Requests** (`/admission-requests`, Admin only) — Search, status filtering (`PENDING`/`APPROVED`/`REJECTED`/`ALL`), sorting, pagination, approve confirmation, reject with optional reason.
- **Student Registration** (`/student-registration`, Admin only) — Direct student record creation.
- **Faculty Management** (`/faculty-management`, Admin only) — Create individual faculty accounts with auto-generated `FAC-XXXX` IDs and temporary passwords, search, department/status filters, view details, edit info, and activate/deactivate accounts.
- **Faculty Profile** (`/faculty-profile`, Faculty only) — Personalized faculty details, temporary-password prompt, edit display name/mobile, and Change Password.
- **Student Management** (`/students`, Admin & Faculty) — Search, department filter, sort, pagination, functional **View Details** dialog (academic overview + `Manage Marks` deep link, no private residential fields exposed to faculty), Admin edit/delete dialogs, and Admin linked login provisioning.
- **Course Management** (`/courses`, All roles; Admin writes) — Search, sort, pagination, add/edit/delete dialogs.
- **Marks Management** (`/marks`, Admin & Faculty) — Score entry, PASS/FAIL filters, sort, pagination, edit/delete dialogs.
- **Student Profile** (`/student-profile`, Student only) — Personal & contact details, Edit Profile dialog, profile photograph upload/replace/remove (JPEG/PNG/WebP ≤ 2 MB, shown in Profile/Dashboard/Header), profile completion indicator, read-only official academic details, actual results, printable unofficial academic report, and Change Password security section.
- **Header & Navigation** — Collapsible emerald sidebar, breadcrumbs, light/dark theme toggle (`campuscore-theme`), Campus Updates bell (Admin & Faculty via periodic polling), avatar initials, and logout.

### 7. Database Design (Additive & Non-Destructive)

**`capstone_authdb.users`**
- `user_id` (PK)
- `username` (UNIQUE, NOT NULL)
- `password` (BCrypt hash, NOT NULL, `@JsonIgnore`)
- `role` (`ADMIN`, `FACULTY`, `STUDENT`, NOT NULL)
- `student_id` (nullable until approved/linked)
- `account_status` (`PENDING`, `APPROVED`, `REJECTED`, `INACTIVE`; `NULL` treated as `APPROVED` for legacy accounts)
- `full_name` (VARCHAR 100)
- `email` (UNIQUE, VARCHAR 150)
- `department` (VARCHAR 80)
- `created_at`, `reviewed_at` (DATETIME)
- `reviewed_by` (VARCHAR 60)
- `rejection_reason` (VARCHAR 500)
- `password_changed_at` (DATETIME)
- `faculty_id` (UNIQUE, VARCHAR 40, e.g., `FAC-1001`)
- `mobile_number` (VARCHAR 20)
- `designation` (VARCHAR 100)
- `must_change_password` (TINYINT(1), default `0`)

Additive migration scripts:
- [001_campuscore_admission_workflow.sql](../Database/migrations/001_campuscore_admission_workflow.sql)
- [002_campuscore_student_profile_and_security.sql](../Database/migrations/002_campuscore_student_profile_and_security.sql)
- [003_campuscore_faculty_management.sql](../Database/migrations/003_campuscore_faculty_management.sql)

**`capstone_studentdb.students`**: `student_id`, `student_name`, `email` (UNIQUE, normalized lowercase), `department`, plus additive private profile fields (`@JsonIgnore` on non-self endpoints): `mobile_number`, `date_of_birth`, `city`, `address`, `about_me`, `profile_photo` (`MEDIUMBLOB`), `profile_photo_content_type`, `profile_photo_updated_at`

**`capstone_coursedb.courses`**: `course_id`, `course_name`, `duration`

**`capstone_marksdb.marks`**: `mark_id`, `student_id`, `course_id`, `marks` (0–100)

**`capstone_marksdb.notifications`**: `notification_id`, `student_id`, `student_name`, `department`, `event_type`, `message`, `created_at`

### 8. REST API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Authenticate active/approved users and issue JWT |
| POST | `/api/auth/register-student` | Public (rate limited) | Submit self-registration request (`STUDENT`, `PENDING`) |
| GET | `/api/auth/admission-requests` | `ADMIN` | List admission requests (`?status=&search=`) |
| GET | `/api/auth/admission-requests/summary` | `ADMIN` | Counts of pending/approved/rejected/total requests |
| POST | `/api/auth/admission-requests/{userId}/approve` | `ADMIN` | Idempotent approval: creates/links student record & activates login |
| POST | `/api/auth/admission-requests/{userId}/reject` | `ADMIN` | Reject pending request with optional reason |
| POST | `/api/auth/student-accounts` | `ADMIN` | Provision linked login account for existing student |
| GET | `/api/auth/student-accounts/student-ids` | `ADMIN` | List student IDs with active linked accounts |
| GET | `/api/students` | `ADMIN`, `FACULTY` | List all students |
| GET | `/api/auth/faculty/me` | `FACULTY` | Get own faculty profile |
| PATCH | `/api/auth/faculty/me` | `FACULTY` | Update own name and mobile number only |
| GET | `/api/auth/faculty` | `ADMIN` | List faculty (`?department=&status=&search=`) |
| GET | `/api/auth/faculty/{userId}` | `ADMIN` | Get faculty details |
| POST | `/api/auth/faculty` | `ADMIN` | Create faculty account (auto ID, temp password reset required) |
| PUT | `/api/auth/faculty/{userId}` | `ADMIN` | Update faculty details |
| PATCH | `/api/auth/faculty/{userId}/status` | `ADMIN` | Activate or deactivate faculty account |
| GET | `/api/students/{id}/photo` | `ADMIN`, `FACULTY`, owning `STUDENT` | Authorized student profile photo read (`nosniff`) |
| POST | `/api/auth/change-password` | `ADMIN`, `FACULTY`, `STUDENT` | Change own password (verifies current BCrypt hash) |
| GET | `/api/students/me` | `STUDENT` | Get own complete profile (JWT `studentId` claim) |
| PATCH | `/api/students/me` | `STUDENT` | Update permitted personal fields only (no email/dept/role) |
| POST | `/api/students/me/photo` | `STUDENT` | Upload/replace profile photo (JPEG/PNG/WebP ≤ 2 MB) |
| GET | `/api/students/me/photo` | `STUDENT` | Fetch own profile photo bytes (`nosniff`) |
| DELETE | `/api/students/me/photo` | `STUDENT` | Remove own profile photo |
| GET | `/api/students/{id}` | `ADMIN`, `FACULTY`, owning `STUDENT` | Get student by ID |
| POST | `/api/students` | `ADMIN` | Create student record (publishes Kafka event) |
| PUT | `/api/students/{id}` | `ADMIN` | Update student record |
| DELETE | `/api/students/{id}` | `ADMIN` | Delete student record |
| GET | `/api/courses` | `ADMIN`, `FACULTY`, `STUDENT` | List all courses |
| GET | `/api/courses/{id}` | `ADMIN`, `FACULTY`, `STUDENT` | Get course by ID |
| POST/PUT/DELETE | `/api/courses` / `/{id}` | `ADMIN` | Manage courses |
| GET/POST/PUT/DELETE | `/api/marks` / `/{id}` | `ADMIN`, `FACULTY` | Manage marks (0–100, PASS >= 35) |
| GET | `/api/marks/student/{studentId}` | `ADMIN`, `FACULTY`, owning `STUDENT` | Student marks |
| GET | `/api/marks/course/{courseId}` | `ADMIN`, `FACULTY` | Course marks |
| GET | `/api/marks/details/{id}` | `ADMIN`, `FACULTY` | Joined marks details via OpenFeign + Resilience4J |
| GET | `/api/marks/notifications` | `ADMIN`, `FACULTY` | Kafka-generated student registration notifications |

### 9. Security Controls
- **BCrypt Password Hashing** for all accounts; plaintext passwords never stored, logged, or serialized (`@JsonIgnore` + DTOs).
- **Server-Side Role Enforcement**: Public self-registration DTO has no role/status/studentId fields; server always sets `Role.STUDENT` and `AccountStatus.PENDING`.
- **Rate Limiting**: In-memory sliding window (`10` attempts / `15 min` per client IP) on `POST /auth/register-student` returning HTTP `429`.
- **Pending/Rejected Login Blocking**: Password verified first (prevents username enumeration), then returns HTTP `403` for `PENDING` or `REJECTED` accounts.
- **No Unprotected Internal Endpoints**: `auth-service` forwards the authenticated Admin's Bearer JWT token to `student-service` (`POST /students`, `GET /students/by-email`, `GET /students/{id}`).
- **Student Ownership Enforcement**: Students can only read their own profile and marks using JWT `studentId` claim.
- **Faculty Restrictions**: Faculty cannot approve admissions, register students, or manage login accounts (enforced in API Gateway, Auth Service, Student Service, and Angular guards).
- **Known Limitation — Stateless JWT Revocation**: Because authentication uses stateless HS256 JWTs, previously issued tokens remain cryptographically valid until their 1-hour expiry after a password change or faculty deactivation. Deactivated accounts and wrong credentials are immediately blocked from obtaining new tokens.

### 10. Kafka & Resilience4J
- Kafka topic `student-registration-topic` produces `STUDENT_REGISTERED` events from `StudentEventProducer` strictly `@TransactionalEventListener(AFTER_COMMIT)` when a **new** student record is saved.
- Repeated approval attempts are idempotent (recovering existing student by email on `409`) so duplicate students and duplicate Kafka events are prevented.
- `marks-service` `StudentEventConsumer` checks `existsByStudentIdAndEventType(...)` for consumer-side idempotency.
- `ResilientClientService` protects OpenFeign calls to `student-service` and `course-service` with Resilience4J circuit breakers (`503 Service Unavailable` fallback when unavailable).

### 11. Restart Instructions
After code updates, restart the three modified backend services (leave MySQL, Kafka, Eureka, Course Service, and Marks Service running):
1. `auth-service` (port `8084`)
2. `student-service` (port `8081`)
3. `api-gateway` (port `8080`)
4. Frontend (`4201`) auto-reloads with `ng serve`, or restart with `ng serve --port 4201 --proxy-config proxy.conf.json`.

### 12. Screenshots & Evidence
See [Screenshot_Index.md](../Screenshots/Screenshot_Index.md) for the complete inventory distinguishing final CampusCore captures, retained backend/database evidence, historical development screenshots, and authenticated screens pending manual capture.

### 13. Author
Vishnu Michanagatla — Wipro TalentNext Capstone Project
