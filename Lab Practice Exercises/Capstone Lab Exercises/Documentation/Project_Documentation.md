# Student Management System
## Wipro TalentNext Capstone Project Documentation

### 1. Project Title

Student Management System Using Java Full Stack Microservices

### 2. Developed By

Vishnu Michanagatla

### 3. Problem Statement

Manual management of student records, courses and academic marks can result in data duplication, errors and inefficient academic administration.

The Student Management System provides a centralized application for managing academic information through a distributed microservices architecture.

### 4. Project Objectives

- Simplify student registration and management.
- Manage academic courses and marks.
- Provide secure role-based access.
- Enable independent microservice development.
- Support asynchronous event-driven notifications.
- Improve fault tolerance using circuit breakers.

### 5. System Architecture

![Architecture Diagram](Capstone_Architecture.png)

### 6. Frontend Modules

- Login
- Dashboard
- Student Registration
- Student Management
- Course Management
- Marks Management
- Student Profile
- Navigation and Logout

### 7. Backend Microservices

Student Service:
Manages student registration and student CRUD operations.

Course Service:
Manages academic courses and course CRUD operations.

Marks Service:
Manages marks, academic results and notifications.

Auth Service:
Provides user authentication and JWT generation.

API Gateway:
Provides centralized routing and authorization.

Eureka Server:
Provides service registration and discovery.

### 8. Database Design

Student Database:
- students
- student_id
- student_name
- email
- department

Course Database:
- courses
- course_id
- course_name
- duration

Marks Database:
- marks
- mark_id
- student_id
- course_id
- marks

Notification Table:
- notification_id
- student_id
- student_name
- department
- event_type
- message
- created_at

Authentication Database:
- users
- user_id
- username
- password
- role
- student_id

### 9. REST API Endpoints

| Method | Endpoint |
|---|---|
| POST | /api/auth/login |
| GET | /api/students |
| POST | /api/students |
| GET | /api/students/{id} |
| PUT | /api/students/{id} |
| DELETE | /api/students/{id} |
| GET | /api/courses |
| POST | /api/courses |
| GET | /api/courses/{id} |
| PUT | /api/courses/{id} |
| DELETE | /api/courses/{id} |
| GET | /api/marks |
| POST | /api/marks |
| GET | /api/marks/{id} |
| PUT | /api/marks/{id} |
| DELETE | /api/marks/{id} |
| GET | /api/marks/student/{studentId} |
| GET | /api/marks/course/{courseId} |
| GET | /api/marks/details/{id} |
| GET | /api/marks/notifications |

### 10. Authentication and Security

Spring Security and JWT provide authentication and role-based authorization.

Supported roles:

- ADMIN
- FACULTY
- STUDENT

Students are restricted to their own student records and marks through the permitted student-specific endpoints.

### 11. Microservice Communication

Netflix Eureka provides service discovery.

OpenFeign enables the Marks Service to retrieve student and course information from the corresponding microservices.

### 12. Kafka Integration

Kafka Topic: student-registration-topic

Producer: Student Service

Consumer: Marks Service

Event Type: STUDENT_REGISTERED

Example event:

{
  "studentId": 1,
  "studentName": "Sample Student",
  "department": "CSE",
  "eventType": "STUDENT_REGISTERED"
}

The consumer processes registration events and generates notification records.

### 13. Circuit Breaker

Resilience4J protects communication with Student Service and Course Service.

Circuit breaker states:

- CLOSED
- OPEN
- HALF_OPEN

The intended fallback response is HTTP 503 when a dependent service is unavailable.

### 14. Testing Strategy

- Postman REST API testing
- Positive and negative test cases
- Boundary value testing
- Duplicate record validation
- JWT authentication testing
- Role-based authorization testing
- Kafka producer and consumer testing
- Circuit breaker failure and recovery
- JUnit and Mockito unit testing

Actual results must be verified using application execution evidence.

### 15. Generative AI Evaluation

Generative AI assisted with:

- Code explanation
- Code review
- Debugging
- Test case generation
- REST API documentation

AI-generated reports are stored in the GenAI-Evaluation folder.

### 16. Future Enhancements

- Attendance management
- Academic performance analytics
- Email notifications
- Docker containerization
- Cloud deployment
- Automated CI/CD pipelines

### 17. Conclusion

The Student Management System demonstrates the integration of modern full-stack technologies with microservices, database management, authentication, asynchronous communication and fault tolerance.

The documentation describes the intended implementation. Successful execution must be confirmed through actual test results.
