# Student Management Microservices Application

## Project Overview

A backend microservices application developed using Spring Boot and Spring Cloud for managing student registrations, courses and marks.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Netflix Eureka
- Spring Cloud Gateway
- OpenFeign and LoadBalancer
- Resilience4J
- Apache Kafka
- Swagger OpenAPI
- JUnit and Mockito
- Postman
- Maven

## Microservices

| Service | Port |
|---|---|
| Eureka Server | 8761 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |
| API Gateway | 8080 |

## Features

- Student registration and CRUD operations
- Course management
- Marks management and validation
- Service discovery using Eureka
- Centralized API routing
- Service-to-service communication
- Circuit breaker and fallback handling
- Kafka-based student registration events
- REST API documentation using Swagger
- Unit testing using JUnit and Mockito

## Database

- miniproject_studentdb
- miniproject_coursedb
- miniproject_marksdb

## How to Run

1. Execute the database setup script.
2. Configure the DB_PASSWORD environment variable.
3. Start MySQL and Apache Kafka.
4. Start Eureka Server.
5. Start Student, Course and Marks services.
6. Start API Gateway.
7. Import the Postman collection and test the endpoints.

## Submission Contents

- Microservices source code
- Postman collection
- Database setup script
- Architecture diagram
- Testing and implementation screenshots

## Developed By

Michanagatla Vishnu

Wipro TalentNext – GenAI and Backend Evaluation