# Capstone Project – Student Management System

## 1. Project Selection

Student Management System using Full Stack Microservices Architecture.

## 2. Problem Statement

Educational institutions require a centralized application to manage student registrations, courses and academic marks. This project provides a secure and scalable solution using Angular, Spring Boot Microservices and MySQL.

## 3. Objectives

- Manage student information, courses and marks.
- Implement secure JWT authentication.
- Provide role-based access for Admin, Faculty and Student.
- Implement microservices communication.
- Integrate Kafka event-driven notifications.
- Implement fault tolerance using Resilience4J.

## 4. Frontend Modules

- Login Page
- Student Registration
- Student Dashboard
- Course Management
- Marks Management

## 5. Backend Microservices

| Service | Port |
|---|---|
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| Authentication Service | 8084 |
| API Gateway | 8080 |
| Eureka Server | 8761 |

## 6. Database Design

| Database | Table | Fields |
|---|---|---|
| capstone_studentdb | students | student_id, student_name, email, department |
| capstone_coursedb | courses | course_id, course_name, duration |
| capstone_marksdb | marks | mark_id, student_id, course_id, marks |
| capstone_authdb | users | user_id, username, password_hash, role, student_id |

## 7. REST API Endpoints

| Method | Endpoint |
|---|---|
| GET, POST | /api/students |
| GET, PUT, DELETE | /api/students/{id} |
| GET, POST | /api/courses |
| GET, PUT, DELETE | /api/courses/{id} |
| GET, POST | /api/marks |
| GET, PUT, DELETE | /api/marks/{id} |
| POST | /api/auth/login |

## 8. Kafka Event Design

- Topic: capstone-student-events
- Event: STUDENT_REGISTERED
- Producer: Student Service
- Consumer: Marks Service
- Purpose: Student registration notifications

## 9. Technologies

Angular, Angular Material, TypeScript, Java 21, Spring Boot, Spring Data JPA, MySQL, Eureka, Spring Cloud Gateway, OpenFeign, Spring Security, JWT, Apache Kafka, Resilience4J, JUnit, Mockito, Postman and GitHub.

## 10. Expected Outcome

A secure full-stack Student Management application with independent microservices, database persistence, REST API integration, event-driven communication and fault tolerance.

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Capstone Project