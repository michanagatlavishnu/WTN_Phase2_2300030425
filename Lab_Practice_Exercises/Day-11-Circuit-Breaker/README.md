# Day-11 – Circuit Breaker using Resilience4J

## Objective

To implement the Circuit Breaker pattern using Resilience4J in a microservices application and handle service failures using a fallback mechanism.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Eureka Discovery Server
- OpenFeign
- Spring Cloud LoadBalancer
- Resilience4J
- Spring Boot Actuator
- Postman
- Maven

## Exercises Implemented

1. Integrated Resilience4J into Student Service.
2. Configured Circuit Breaker failure threshold, wait duration and fallback method.
3. Simulated Course Service failure.
4. Tested fallback responses using Postman.
5. Tested CLOSED, OPEN and HALF_OPEN states.
6. Tested service recovery and transition back to CLOSED.

## Service Configuration

| Service | Port |
|---|---|
| Eureka Server | 8761 |
| Student Service | 8081 |
| Course Service | 8082 |

## Circuit Breaker Configuration

| Parameter | Value |
|---|---|
| Sliding Window Size | 5 |
| Minimum Number of Calls | 5 |
| Failure Rate Threshold | 50% |
| Wait Duration | 30 seconds |
| Permitted HALF_OPEN Calls | 2 |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Add student |
| GET | /students | Get all students |
| GET | /students/{id} | Get student by ID |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |
| GET | /students/{studentId}/courses/{courseId} | Get student and course details |
| GET | /students/circuit-breaker/status | Monitor Circuit Breaker state |
| GET | /actuator/health | Check application health |

## Circuit Breaker States

- **CLOSED:** Allows normal service communication.
- **OPEN:** Blocks requests to the failing service and returns a fallback response.
- **HALF_OPEN:** Allows limited trial requests to check service recovery.

## Database

Database Name: `student_service_day11`

Table Name: `students`

## Screenshots

The Screenshots folder contains 24 screenshots covering application execution, API testing, service failure, fallback responses, Circuit Breaker states, service recovery, database verification and architecture diagrams.

## Learning Outcomes

- Understanding fault tolerance in microservices.
- Implementing the Circuit Breaker pattern.
- Handling service failures using fallback methods.
- Monitoring Circuit Breaker states.
- Understanding automatic service recovery.

## Author

Michanagatla Vishnu

Wipro TalentNext – Day-wise Lab Practice Exercises
<!-- Day-11 -->
