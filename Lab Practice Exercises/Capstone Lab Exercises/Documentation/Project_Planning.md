# CampusCore – Student Management System
## Wipro TalentNext Capstone Project Plan

> *The heart of academic management.*

## 1. Project Selection

**CampusCore** — Full-Stack Student Management System using Angular and Spring Boot Microservices Architecture.

## 2. Problem Statement

Educational institutions require a centralized, secure platform to manage student admissions, records, faculty accounts, courses, and academic marks. CampusCore provides a role-based university portal powered by Angular, Spring Boot Microservices, MySQL, Apache Kafka, and Resilience4J.

## 3. Objectives

- Manage student self-registration, administrator admission approval, courses, faculty accounts, and marks.
- Implement secure BCrypt + stateless JWT authentication.
- Enforce role-based access control for `ADMIN`, `FACULTY`, and `STUDENT`.
- Implement inter-service communication with OpenFeign and Eureka service discovery.
- Integrate asynchronous event-driven student registration notifications via Apache Kafka (`student-registration-topic`).
- Implement fault tolerance using Resilience4J circuit breakers.

## 4. Frontend Modules (`http://localhost:4201`)

- Login Page (`/login`) with role selector cards and `Create Student Account` link
- Student Self-Registration (`/register`) with password strength guidance
- Role-Specific Dashboards (`/dashboard`) for Admin, Faculty, and Student
- Admission Requests (`/admission-requests`, Admin only)
- Direct Student Registration (`/student-registration`, Admin only)
- Student Management (`/students`, Admin CRUD + Faculty functional View Details dialog)
- Faculty Management (`/faculty-management`, Admin only)
- Faculty Profile (`/faculty-profile`, Faculty only)
- Course Management (`/courses`)
- Marks Management (`/marks`, with `?studentId=` deep linking)
- Student Profile (`/student-profile`, Edit Profile, photo upload, printable report, Change Password)

## 5. Backend Microservices

| Service | Port |
|---|---|
| Angular Frontend | 4201 |
| API Gateway | 8080 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| Authentication Service | 8084 |
| Eureka Server | 8761 |
| Apache Kafka | 9092 |
| MySQL | 3306 |

## 6. Database Design (Additive Migrations `001`–`003`)

| Database | Table | Key Columns |
|---|---|---|
| `capstone_studentdb` | `students` | `student_id`, `student_name`, `email`, `department`, `mobile_number`, `date_of_birth`, `city`, `address`, `about_me`, `profile_photo` (MEDIUMBLOB), `profile_photo_content_type`, `profile_photo_updated_at` |
| `capstone_coursedb` | `courses` | `course_id`, `course_name`, `duration` |
| `capstone_marksdb` | `marks` | `mark_id`, `student_id`, `course_id`, `marks` (0–100) |
| `capstone_marksdb` | `notifications` | `notification_id`, `student_id`, `student_name`, `department`, `event_type`, `message`, `created_at` |
| `capstone_authdb` | `users` | `user_id`, `username`, `password`, `role`, `student_id`, `account_status`, `full_name`, `email`, `department`, `created_at`, `reviewed_at`, `reviewed_by`, `rejection_reason`, `password_changed_at`, `faculty_id`, `mobile_number`, `designation`, `must_change_password` |

## 7. Key REST API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/register-student` | Public (rate limited) |
| POST | `/api/auth/change-password` | Authenticated |
| GET/POST | `/api/auth/admission-requests` (`/{id}/approve`, `/{id}/reject`) | `ADMIN` |
| GET/POST/PUT/PATCH | `/api/auth/faculty` (`/{id}/status`) | `ADMIN` |
| GET/PATCH | `/api/auth/faculty/me` | `FACULTY` |
| GET/POST/PUT/DELETE | `/api/students` / `/{id}` | `ADMIN` (write), `FACULTY` (academic read) |
| GET/PATCH | `/api/students/me`, `/api/students/me/photo` | `STUDENT` |
| GET | `/api/students/{id}/photo` | `ADMIN`, `FACULTY`, owning `STUDENT` |
| GET/POST/PUT/DELETE | `/api/courses` / `/{id}` | All read / `ADMIN` write |
| GET/POST/PUT/DELETE | `/api/marks` / `/{id}` | `ADMIN`, `FACULTY` |
| GET | `/api/marks/student/{studentId}` | `ADMIN`, `FACULTY`, owning `STUDENT` |
| GET | `/api/marks/notifications` | `ADMIN`, `FACULTY` |

## 8. Kafka Event Design

- Topic: `student-registration-topic`
- Event: `STUDENT_REGISTERED`
- Producer: `student-service` (`@TransactionalEventListener(AFTER_COMMIT)`)
- Consumer: `marks-service` (idempotent duplicate check)
- Purpose: Campus Updates student registration notifications

## 9. Technologies

Angular, Angular Material, TypeScript, Java 21, Spring Boot, Spring Data JPA, MySQL 8.0, Netflix Eureka, Spring Cloud Gateway, OpenFeign, Spring Security, JWT, BCrypt, Apache Kafka, Resilience4J, JUnit 5, Mockito, Postman, and GitHub.

## Developed By

Vishnu Michanagatla — Wipro TalentNext Capstone Project
