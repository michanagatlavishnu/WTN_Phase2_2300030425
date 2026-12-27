# 🎓 Student Management System – Capstone Project

## Wipro TalentNext – Java Full Stack Development

**Developed by:** Vishnu Michanagatla  
**Program:** Wipro TalentNext  
**Project Type:** Java Full Stack Microservices Application

---

## 📌 Project Overview

The Student Management System is a full-stack web application designed to simplify student registration, course management, academic marks management and notification processing.

The application follows a microservices-based architecture using Spring Boot for backend development, Angular for frontend development and MySQL for database management.

The project incorporates JWT authentication, role-based authorization, service discovery, centralized API routing, inter-service communication, Kafka event processing and fault tolerance using Resilience4J.

---

## 🎯 Project Objectives

- Develop a complete Java full-stack application.
- Implement independent Spring Boot microservices.
- Manage student, course and academic marks information.
- Implement secure authentication and authorization.
- Provide role-specific dashboards and functionality.
- Enable communication between microservices.
- Implement event-driven notifications using Apache Kafka.
- Improve application resilience using circuit breakers.
- Perform REST API testing and unit testing.
- Utilize Generative AI for development assistance and documentation.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Programming Language | Java 21, TypeScript |
| Frontend | Angular, Angular Material, HTML, CSS |
| Backend | Spring Boot, Spring MVC |
| Database | MySQL |
| ORM | Spring Data JPA, Hibernate |
| Security | Spring Security, JWT |
| Service Discovery | Netflix Eureka |
| API Routing | Spring Cloud API Gateway |
| Inter-Service Communication | OpenFeign |
| Event Streaming | Apache Kafka |
| Fault Tolerance | Resilience4J |
| Testing | JUnit, Mockito, Postman |
| Build Tools | Maven, npm |
| Development Tools | Spring Tool Suite, VS Code, MySQL Workbench |
| Version Control | Git and GitHub |
| Generative AI | ChatGPT |

---

## 🏗️ System Architecture

![Capstone Architecture](Documentation/Capstone_Architecture.png)

The Angular frontend communicates with backend microservices through the API Gateway.

Netflix Eureka manages service registration and discovery. OpenFeign enables communication between microservices, while Apache Kafka supports asynchronous student registration events and notification generation.

Resilience4J protects inter-service communication against dependency failures.

---

## 📂 Project Folder Structure

```text
Capstone Lab Exercises/
│
├── frontend/
│   └── student-management-app/
│
├── student-service/
├── course-service/
├── marks-service/
├── auth-service/
├── api-gateway/
├── eureka-server/
│
├── Database/
│   └── database_setup.sql
│
├── Documentation/
│   ├── Capstone_Architecture.png
│   ├── Project_Documentation.md
│   └── GenAI-Evaluation/
│       ├── 01_Code_Review.md
│       ├── 02_Debugging_and_Test_Cases.md
│       └── 03_API_Documentation.md
│
├── Postman/
│   └── Student_Management.postman_collection.json
│
├── Screenshots/
├── .gitignore
└── README.md
```

---

## ⚙️ Microservices and Port Configuration

| Component | Port | Responsibility |
|---|---:|---|
| Angular Frontend | 4201 | User interface |
| API Gateway | 8080 | Centralized API routing |
| Student Service | 8081 | Student management |
| Course Service | 8082 | Course management |
| Marks Service | 8083 | Marks and notifications |
| Auth Service | 8084 | Authentication and JWT |
| Eureka Server | 8761 | Service discovery |
| Apache Kafka | 9092 | Event streaming |
| MySQL | 3306 | Database management |

---

## ✨ Project Features

### Authentication and Authorization

- Secure user login.
- JWT token generation and validation.
- Role-based access control.
- ADMIN, FACULTY and STUDENT roles.
- Protected Angular routes.
- JWT HTTP interceptor.
- Unauthorized access prevention.

### Student Management

- Register new students.
- View student records.
- Search student information.
- Update student details.
- Delete student records.
- Duplicate email validation.

### Course Management

- Create academic courses.
- View available courses.
- Update course information.
- Delete courses.
- Duplicate course validation.

### Marks Management

- Assign marks to students.
- View and update marks.
- Delete marks records.
- Retrieve marks by student or course.
- Validate marks between 0 and 100.
- Prevent duplicate student-course records.
- Automatic PASS or FAIL calculation.
- Retrieve combined student and course details.

### Student Dashboard

- View personal student information.
- View academic marks.
- View enrolled subjects represented by marks records.
- Calculate average marks.
- Display academic performance and results.

### Microservices Communication

- Netflix Eureka service discovery.
- Centralized routing through API Gateway.
- OpenFeign communication.
- JWT forwarding between services.

### Kafka Integration

- Student registration event generation.
- Kafka producer and consumer.
- Asynchronous event processing.
- Notification generation and storage.
- Duplicate notification prevention.

### Fault Tolerance

- Resilience4J circuit breaker.
- Dependent service failure handling.
- HTTP 503 fallback responses.
- Circuit breaker recovery scenarios.

---

## 🔐 Role-Based Access Control

| Operation | ADMIN | FACULTY | STUDENT |
|---|---|---|---|
| Login | Yes | Yes | Yes |
| View dashboard | Yes | Yes | Yes |
| Register students | Yes | No | No |
| View students | Yes | Yes | Own record |
| Update students | Yes | No | No |
| Delete students | Yes | No | No |
| View courses | Yes | Yes | Yes |
| Manage courses | Yes | No | No |
| View marks | Yes | Yes | Own marks |
| Manage marks | Yes | Yes | No |
| View notifications API | Yes | Yes | No |

Student-specific endpoints enforce ownership restrictions at the backend.

---

## 🗄️ Database Design

The project uses separate MySQL databases for individual business services.

| Database | Tables |
|---|---|
| capstone_studentdb | students |
| capstone_coursedb | courses |
| capstone_marksdb | marks, notifications |
| capstone_authdb | users |

### Students Table

| Column | Description |
|---|---|
| student_id | Primary key |
| student_name | Student name |
| email | Unique email address |
| department | Academic department |

### Courses Table

| Column | Description |
|---|---|
| course_id | Primary key |
| course_name | Course name |
| duration | Course duration |

### Marks Table

| Column | Description |
|---|---|
| mark_id | Primary key |
| student_id | Student identifier |
| course_id | Course identifier |
| marks | Academic score |

### Users Table

| Column | Description |
|---|---|
| user_id | Primary key |
| username | Unique username |
| password | Encoded password |
| role | User role |
| student_id | Associated student identifier |

### Notifications Table

| Column | Description |
|---|---|
| notification_id | Primary key |
| student_id | Student identifier |
| student_name | Student name |
| department | Academic department |
| event_type | Kafka event type |
| message | Notification message |
| created_at | Creation timestamp |

---

## 🌐 REST API Endpoints

### Base URL

http://localhost:8080

### Authentication API

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/login | Authenticate user |

### Student APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/students | Retrieve all students |
| GET | /api/students/{id} | Retrieve student by ID |
| POST | /api/students | Register student |
| PUT | /api/students/{id} | Update student |
| DELETE | /api/students/{id} | Delete student |

### Course APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/courses | Retrieve all courses |
| GET | /api/courses/{id} | Retrieve course by ID |
| POST | /api/courses | Create course |
| PUT | /api/courses/{id} | Update course |
| DELETE | /api/courses/{id} | Delete course |

### Marks APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/marks | Retrieve all marks |
| GET | /api/marks/{id} | Retrieve marks by ID |
| POST | /api/marks | Create marks |
| PUT | /api/marks/{id} | Update marks |
| DELETE | /api/marks/{id} | Delete marks |
| GET | /api/marks/student/{studentId} | Retrieve student marks |
| GET | /api/marks/course/{courseId} | Retrieve course marks |
| GET | /api/marks/details/{id} | Retrieve combined academic details |

### Notification API

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/marks/notifications | Retrieve notifications |

**Total REST API operations: 20**

Protected APIs require a valid JWT Bearer token.

---

## 📨 Apache Kafka Integration

| Configuration | Value |
|---|---|
| Bootstrap Server | localhost:9092 |
| Topic | student-registration-topic |
| Producer | Student Service |
| Consumer | Marks Service |
| Consumer Group | capstone-marks-notification-group |
| Event Type | STUDENT_REGISTERED |

### Event Workflow

1. ADMIN registers a new student.
2. Student Service saves the student record.
3. After the database transaction commits, the producer attempts to publish a Kafka event.
4. Kafka delivers the event to the Marks Service consumer.
5. The consumer processes the event.
6. A notification record is generated.
7. Notifications can be retrieved using the notification API.

### Example Kafka Event

```json
{
  "studentId": 1,
  "studentName": "Sample Student",
  "department": "CSE",
  "eventType": "STUDENT_REGISTERED"
}
```

The example represents the event structure. Actual values depend on the registered student.

---

## 🛡️ Resilience4J Circuit Breaker

Resilience4J protects the Marks Service when communicating with Student Service and Course Service.

| Configuration | Value |
|---|---|
| Sliding Window Size | 5 |
| Minimum Number of Calls | 3 |
| Failure Rate Threshold | 50% |
| Open State Waiting Duration | 15 seconds |
| Half-Open Permitted Calls | 2 |

### Circuit Breaker States

- CLOSED: Normal service communication.
- OPEN: Requests are temporarily blocked after repeated failures.
- HALF_OPEN: Limited requests are permitted to check service recovery.

The intended fallback response for unavailable dependent services is HTTP 503 Service Unavailable.

---

## 🚀 Installation and Execution

### Prerequisites

- Java 21
- Maven
- Node.js and npm
- Angular CLI
- MySQL Server
- Apache Kafka
- Git
- Spring Tool Suite or another Java IDE
- Postman

### Step 1: Clone the Repository

```bash
git clone https://github.com/michanagatlavishnu/Wipro-TalentNext-Day-wise-Lab-Practice-Exercises.git
```

Navigate to the Capstone project:

```bash
cd "Wipro-TalentNext-Day-wise-Lab-Practice-Exercises/Lab Practice Exercises/Capstone Lab Exercises"
```

Repository access is required if the repository is private.

### Step 2: Configure MySQL

Execute the following SQL script using MySQL Workbench:

[Database Setup Script](Database/database_setup.sql)

This creates the required databases.

Application tables are generated by Hibernate according to the entity mappings when the respective services start.

### Step 3: Configure Environment Variables

Configure the following environment variables in the required Spring Boot applications:

| Variable | Purpose |
|---|---|
| DB_PASSWORD | MySQL database password |
| JWT_SECRET | Base64-encoded JWT signing secret |

Use the same JWT signing secret across the authentication service, API Gateway and protected microservices.

The decoded JWT secret must contain at least 32 bytes for HS256.

For initial demo account creation, configure the Auth Service with:

- SEED_ENABLED=true
- DEMO_PASSWORD with a strong password of at least 12 characters.

Disable account seeding after initialization.

Never commit actual passwords, JWT tokens or signing secrets.

### Step 4: Start Apache Kafka

Start the configured local Kafka broker on port 9092.

Create the student registration topic if it does not already exist.

Example Windows command from the Kafka installation directory:

```cmd
bin\windows\kafka-topics.bat --create --if-not-exists --topic student-registration-topic --bootstrap-server localhost:9092 --partitions 1 --replication-factor 1
```

### Step 5: Start Backend Services

Start the applications in the following order:

1. MySQL Server
2. Apache Kafka
3. Eureka Server
4. Auth Service
5. Student Service
6. Course Service
7. Marks Service
8. API Gateway

Import the backend projects into Spring Tool Suite as existing Maven projects.

Run each project as a Spring Boot application.

Verify service registration at:

http://localhost:8761

### Step 6: Start Angular Frontend

Navigate to the frontend application:

```bash
cd frontend/student-management-app
```

Install dependencies:

```bash
npm install
```

Start the application:

```bash
ng serve --port 4201 --proxy-config proxy.conf.json
```

Open the application:

http://localhost:4201

### Step 7: Login

The application supports the following demo usernames:

| Username | Role |
|---|---|
| admin | ADMIN |
| faculty | FACULTY |
| student | STUDENT |

Use the password configured during initial account creation.

The student account must be associated with an existing student record for the student profile to work correctly.

---

## 🧪 Testing and Validation

### REST API Testing

Postman is used for testing:

- Student CRUD operations.
- Course CRUD operations.
- Marks CRUD operations.
- Authentication and authorization.
- Invalid request validation.
- Duplicate record handling.
- Boundary value testing.
- Student ownership restrictions.
- Kafka notification retrieval.
- Circuit breaker failure and recovery.

### Unit Testing

JUnit and Mockito are used for service-layer testing scenarios involving:

- StudentServiceTest.java
- MarksServiceTest.java
- ResilientClientServiceTest.java

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Resource deleted successfully |
| 400 | Invalid input |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Duplicate record or conflict |
| 503 | Service unavailable |

### Postman Collection

[Download Postman Collection](Postman/Student_Management.postman_collection.json)

Import the collection into Postman and configure the required local variables.

The collection contains 22 requests covering 20 API operations, including separate login requests for ADMIN, FACULTY and STUDENT.

Actual execution results must be verified against the running application. Generated test cases are not automatically considered passed.

---

## 🤖 Generative AI Evaluation

Generative AI was utilized to support development, debugging, testing and technical documentation.

| Activity | Purpose |
|---|---|
| Code Explanation | Understand application logic |
| Code Review | Identify issues and improvements |
| Debugging | Diagnose application errors |
| Test Case Generation | Generate positive and negative scenarios |
| API Documentation | Document REST API operations |
| Code Recommendations | Improve maintainability and quality |

### Generative AI Reports

- [Code Review Report](Documentation/GenAI-Evaluation/01_Code_Review.md)
- [Debugging and Test Cases](Documentation/GenAI-Evaluation/02_Debugging_and_Test_Cases.md)
- [REST API Documentation](Documentation/GenAI-Evaluation/03_API_Documentation.md)

AI-generated reports are reference materials. Illustrative schemas, recommendations and expected test results must be verified against the actual implementation.

---

## 📸 Project Screenshots

The Screenshots folder contains available evidence of the development and testing process.

| Screenshot Range | Module |
|---|---|
| 01–26 | Backend, microservices, security and frontend setup |
| 27–40 | Angular modules and role-based functionality |
| 41–47 | Apache Kafka and notification processing |
| 48–50 | Circuit breaker testing |
| 51–53 | JUnit and Mockito testing |
| 54–56 | Generative AI evaluation |
| 57–58 | Architecture and project documentation |
| 59–60 | GitHub upload and final repository |

[View Project Screenshots](Screenshots/)

These ranges represent the planned screenshot organization. Available screenshots provide the actual execution evidence.

---

## 📚 Project Documentation

- [Project Documentation](Documentation/Project_Documentation.md)
- [System Architecture](Documentation/Capstone_Architecture.png)
- [Database Setup](Database/database_setup.sql)
- [Postman Collection](Postman/Student_Management.postman_collection.json)
- [Generative AI Evaluation](Documentation/GenAI-Evaluation/)
- [Project Screenshots](Screenshots/)

---

## 🔒 Security Best Practices

- BCrypt password encoding.
- JWT-based authentication.
- Role-based authorization.
- Backend resource ownership validation.
- Environment variables for sensitive configuration.
- Input validation.
- Duplicate record prevention.
- Exclusion of sensitive and generated files from Git.

---

## 📈 Future Enhancements

- Student attendance management.
- Academic performance analytics.
- Email and SMS notifications.
- Refresh token implementation.
- Reliable Kafka event publication using the transactional outbox pattern.
- Docker containerization.
- Cloud deployment.
- Automated CI/CD pipelines.
- Centralized monitoring and logging.

---

## 🎓 Learning Outcomes

Through this Capstone project, practical experience was gained in:

- Java full-stack application development.
- Angular frontend development.
- Spring Boot microservices architecture.
- REST API development and integration.
- MySQL database management.
- Spring Security and JWT authentication.
- Service discovery and API Gateway.
- OpenFeign inter-service communication.
- Apache Kafka event-driven architecture.
- Resilience4J fault tolerance.
- Software testing and debugging.
- Generative AI-assisted development.
- Git and GitHub version control.

---

## 🏁 Conclusion

The Student Management System Capstone project demonstrates the integration of modern Java full-stack technologies using a microservices-based architecture.

The project brings together frontend development, backend services, database management, authentication, asynchronous communication, fault tolerance, testing and technical documentation.

This project represents the practical application of concepts learned throughout the Wipro TalentNext Java Full Stack Development program.

---

## 👨‍💻 Author

**Vishnu Michanagatla**

Wipro TalentNext – Java Full Stack Development

GitHub: https://github.com/michanagatlavishnu

---

## 🙏 Acknowledgement

I would like to thank Wipro TalentNext, the trainers and mentors for providing guidance and practical learning opportunities throughout the Java Full Stack Development program.

---

⭐ Wipro TalentNext – Student Management System Capstone Project
