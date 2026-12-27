# Student Management System – Capstone Project

## Wipro TalentNext – Java Full Stack Development

**Developed by:** Vishnu Michanagatla

## Project Overview

The Student Management System is a full-stack application designed to manage student records, courses, academic marks and notifications using a microservices architecture.

The project incorporates JWT authentication, role-based authorization, service discovery, inter-service communication, event-driven notifications and fault tolerance.

## Technology Stack

- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security and JWT
- Angular
- Angular Material
- MySQL
- Netflix Eureka
- Spring Cloud API Gateway
- OpenFeign
- Apache Kafka
- Resilience4J
- JUnit and Mockito
- Postman
- Git and GitHub

## Project Architecture

![Project Architecture](Documentation/Capstone_Architecture.png)

## Microservices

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

## Project Features

- Student registration and management
- Course management
- Academic marks management
- Automatic PASS and FAIL calculation
- JWT-based authentication
- ADMIN, FACULTY and STUDENT roles
- Student dashboard and academic profile
- Microservice discovery using Eureka
- Centralized API routing
- OpenFeign inter-service communication
- Kafka student registration events
- Notification generation
- Resilience4J circuit breaker
- Input validation and exception handling

## Role-Based Access

| Feature | ADMIN | FACULTY | STUDENT |
|---|---|---|---|
| View students | Yes | Yes | Own record |
| Manage students | Yes | No | No |
| View courses | Yes | Yes | Yes |
| Manage courses | Yes | No | No |
| View marks | Yes | Yes | Own marks |
| Manage marks | Yes | Yes | No |
| View notifications | Yes | Yes | No |

## Database Configuration

The application uses four separate MySQL databases:

- capstone_studentdb
- capstone_coursedb
- capstone_marksdb
- capstone_authdb

Execute Database/database_setup.sql before starting the backend services.

Configure DB_PASSWORD and JWT_SECRET environment variables wherever required.

Never commit passwords or JWT signing secrets to GitHub.

## Application Startup Order

1. MySQL
2. Apache Kafka
3. Eureka Server
4. Auth Service
5. Student Service
6. Course Service
7. Marks Service
8. API Gateway
9. Angular Frontend

## Frontend Execution

Navigate to the Angular project directory and execute:

npm install

ng serve --port 4201 --proxy-config proxy.conf.json

Open http://localhost:4201

## API Gateway

Base URL: http://localhost:8080

## Testing

The project includes testing scenarios for:

- REST API CRUD operations
- Input validation
- Duplicate records
- JWT authentication
- Role-based authorization
- Kafka event processing
- Circuit breaker failure and recovery
- JUnit and Mockito unit testing

Refer to the Screenshots folder for available execution evidence.

AI-generated test cases are proposed scenarios and do not represent verified execution results.

## Generative AI Evaluation

Generative AI was used to assist with:

- Source code review
- Application debugging
- REST API test case generation
- Technical documentation
- Code improvement recommendations

Reports are available in Documentation/GenAI-Evaluation.

## Conclusion

This capstone project demonstrates Java full-stack development using microservices, Angular, MySQL, security, event-driven communication and fault-tolerance techniques.

## Author

Vishnu Michanagatla

Wipro TalentNext – Java Full Stack Development
