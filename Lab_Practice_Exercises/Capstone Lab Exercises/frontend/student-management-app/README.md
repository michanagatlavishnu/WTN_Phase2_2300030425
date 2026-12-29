# CampusCore – Student Management System

> *The heart of academic management.*

## Wipro TalentNext – Java Full Stack Development Capstone Project

**Developed by:** Vishnu Michanagatla

## Overview

**CampusCore** is a full-stack university academic management portal built with Angular, Spring Boot microservices, MySQL, JWT security, Apache Kafka, OpenFeign, Eureka Service Discovery, and Resilience4J.

## Key Features

- **CampusCore University Portal UI** with deep emerald, teal, ivory, and gold theme plus persisted light/dark mode (`campuscore-theme`).
- **Student Self-Registration (`/register`)** with validation, password strength guidance, rate limiting, and server-side `STUDENT` / `PENDING` enforcement.
- **Administrator Approval Workflow (`/admission-requests`)** with search, status filtering, sorting, pagination, idempotent approval (creates/links student record), and rejection with optional reason.
- **Direct Admin Student Registration & Linked Account Provisioning** (with explicit strong credentials — no shared default passwords).
- **Faculty Management (`/faculty-management`) & Faculty Profile (`/faculty-profile`)** with admin-controlled account creation (`FAC-1001+`), activation/deactivation, temporary password change enforcement, and functional student **View Details** dialog (`Manage Marks` deep link).
- **Student Profile (`/student-profile`)** with Edit Profile dialog, validated `MEDIUMBLOB` photo upload/replace/remove (JPEG/PNG/WebP ≤ 2 MB), profile completion bar, printable unofficial academic report, and Change Password.
- **Role-Based Dashboards** with real backend counts, Pass/Fail donut chart, score distribution, department breakdown, and personalized Student/Faculty portals.
- **Student, Course & Marks Management** with search, filtering, sorting, pagination, Material edit/delete dialogs, and snackbar notifications.
- **Campus Updates Notifications** powered by Kafka `STUDENT_REGISTERED` events via periodic polling (`GET /api/marks/notifications`) for Admin & Faculty.
- **Fault Tolerance** with Resilience4J circuit breakers protecting OpenFeign calls.

## Microservices & Ports

| Service | Port |
|---|---|
| Angular Frontend | 4201 |
| API Gateway | 8080 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| Auth Service | 8084 |
| Eureka Server | 8761 |
| Apache Kafka | 9092 |
| MySQL | 3306 |

## Role-Based Access

| Feature | ADMIN | FACULTY | STUDENT |
|---|---|---|---|
| Student self-registration (public) | — | — | Submits pending request |
| Approve / reject admission requests | Yes | No | No |
| Provision student login accounts | Yes | No | No |
| Manage faculty accounts (create/edit/deactivate) | Yes | No | No |
| Own faculty profile & password | — | Yes | — |
| View students & academic details | Yes | Yes (academic only) | Own record |
| Manage students (create/edit/delete) | Yes | No | No |
| View courses | Yes | Yes | Yes |
| Manage courses | Yes | No | No |
| View marks | Yes | Yes | Own marks |
| Manage marks | Yes | Yes | No |
| View notifications | Yes | Yes | No |

## Database Setup & Migrations

Databases: `capstone_studentdb`, `capstone_coursedb`, `capstone_marksdb`, `capstone_authdb`.

1. Run `Database/database_setup.sql` on a fresh MySQL setup.
2. For existing databases, run the additive, idempotent MySQL 8.0 migrations in order:
   - `Database/migrations/001_campuscore_admission_workflow.sql`
   - `Database/migrations/002_campuscore_student_profile_and_security.sql`
   - `Database/migrations/003_campuscore_faculty_management.sql`
3. Configure `DB_PASSWORD` and `JWT_SECRET` environment variables (never commit secrets).

## Running the Frontend

```bash
npm install
ng serve --port 4201 --proxy-config proxy.conf.json
```

Open `http://localhost:4201`.

## Author

Vishnu Michanagatla — Wipro TalentNext
