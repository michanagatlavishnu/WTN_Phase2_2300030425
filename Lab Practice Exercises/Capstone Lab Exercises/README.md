# CampusCore – Student Management System

> **The heart of academic management.**  
> Wipro TalentNext – Java Full Stack Development Capstone Project · **Developed by Vishnu Michanagatla**

![CampusCore Architecture](Documentation/Capstone_Architecture.png)

## Overview

**CampusCore** is a full-stack university academic management portal built with **Angular**, **Spring Boot Microservices**, **MySQL 8.0**, **Netflix Eureka**, **Spring Cloud API Gateway**, **OpenFeign**, **Resilience4J**, **Apache Kafka**, **Spring Security + JWT**, and **BCrypt**.

## Key Capabilities

- **Public Student Self-Registration (`/register`)** with server-enforced `STUDENT` / `PENDING` role & status, rate limiting (`10 / 15 min`), and password strength guidance.
- **Admin Admission Approval Workflow (`/admission-requests`)** with search, status filtering, sorting, pagination, idempotent approval (forwarding Admin Bearer JWT via Eureka `DiscoveryClient`), and rejection with optional reason.
- **Admin Faculty Management (`/faculty-management`)** with auto-generated `FAC-1001+` IDs, temporary password change enforcement on first login, search, department/status filters, edit, and activate/deactivate controls.
- **Student & Faculty Profiles** with permitted self-editing, validated JPEG/PNG/WebP (`≤ 2 MB`) student profile photographs (`MEDIUMBLOB`), profile completion indicator, printable unofficial academic report, and secure BCrypt Change Password.
- **Functional Faculty Student View Details Dialog** showing academic metrics and a `Manage Marks` deep link (`/marks?studentId=<id>`) without exposing private residential data.
- **Student, Course & Marks Management** with search, filtering, sorting, pagination, Material dialogs, and PASS/FAIL indicators (0–100 scale, passing threshold 35).
- **Kafka Event-Driven Notifications** (`student-registration-topic`, `STUDENT_REGISTERED`, `@TransactionalEventListener(AFTER_COMMIT)` + idempotent consumer).
- **Resilience4J Circuit Breakers** protecting OpenFeign calls with graceful `503` fallback and recovery.
- **University Portal UI** with deep emerald, teal, ivory, and gold theme plus persisted light/dark mode (`campuscore-theme`).

## Services & Ports

| Service | Directory | Port | Database |
|---|---|---:|---|
| Angular Frontend | `frontend/student-management-app` | `4201` | — |
| API Gateway | `api-gateway/capstone-api-gateway` | `8080` | — |
| Student Service | `student-service/capstone-student-service` | `8081` | `capstone_studentdb` |
| Course Service | `course-service/capstone-course-service` | `8082` | `capstone_coursedb` |
| Marks Service | `marks-service/capstone-marks-service` | `8083` | `capstone_marksdb` |
| Auth Service | `auth-service/capstone-auth-service` | `8084` | `capstone_authdb` |
| Eureka Server | `eureka-server/capstone-eureka-server` | `8761` | — |
| Apache Kafka | External broker | `9092` | — |
| MySQL | MySQL 8.0 | `3306` | All 4 schemas |

## Database Setup & Migrations

1. Run [`Database/database_setup.sql`](Database/database_setup.sql) on a fresh MySQL instance.
2. Apply the safe, additive, idempotent migrations in order:
   - [`001_campuscore_admission_workflow.sql`](Database/migrations/001_campuscore_admission_workflow.sql)
   - [`002_campuscore_student_profile_and_security.sql`](Database/migrations/002_campuscore_student_profile_and_security.sql)
   - [`003_campuscore_faculty_management.sql`](Database/migrations/003_campuscore_faculty_management.sql)
3. Set `DB_PASSWORD` and `JWT_SECRET` as environment variables (never commit secrets).

## Documentation & Artifacts

- **Full Documentation & API Reference:** [`Documentation/Project_Documentation.md`](Documentation/Project_Documentation.md)
- **Project Plan:** [`Documentation/Project_Planning.md`](Documentation/Project_Planning.md)
- **Architecture Diagram:** [`Documentation/Capstone_Architecture.png`](Documentation/Capstone_Architecture.png)
- **Postman Collection:** [`Postman/Student_Management.postman_collection.json`](Postman/Student_Management.postman_collection.json)
- **Screenshot Index:** [`Screenshots/Screenshot_Index.md`](Screenshots/Screenshot_Index.md)
- **Production Deployment Guide (Docker / Oracle Cloud ₹0):** [`Documentation/Deployment_Guide.md`](Documentation/Deployment_Guide.md)
- **Render Blueprint & Feasibility Guide:** [`Documentation/Render_Deployment_Guide.md`](Documentation/Render_Deployment_Guide.md) · [`render.yaml`](render.yaml)
- **Docker Compose Stack:** [`docker-compose.yml`](docker-compose.yml) · [`docker-compose.https.yml`](docker-compose.https.yml) · [`.env.example`](.env.example)
- **Frontend Setup:** [`frontend/student-management-app/README.md`](frontend/student-management-app/README.md)

## Running the Frontend

```bash
cd frontend/student-management-app
npm install
ng serve --port 4201 --proxy-config proxy.conf.json
```

Open `http://localhost:4201`.

## Security Note

- Stateless HS256 JWT tokens remain cryptographically valid until their 1-hour expiry after a password change or faculty deactivation; deactivated accounts and old passwords are immediately rejected on new login requests.
- No passwords, JWT tokens, or private student records are committed to this repository.
