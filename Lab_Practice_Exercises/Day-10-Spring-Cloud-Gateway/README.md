# Day-10 – Spring Cloud Gateway

## Objective

To implement Spring Cloud Gateway as a single entry point for multiple microservices using Eureka Service Discovery and Spring Cloud LoadBalancer.

## Exercises

- Exercise 1: Create a Spring Cloud Gateway application.
- Exercise 2: Configure routing for Student, Course and Marks services.
- Exercise 3: Execute REST API requests through the Gateway using Postman.
- Exercise 4: Implement and test discovery-based routing.
- Exercise 5: Compare direct microservice access with Gateway access.

## Technologies Used

- Java 21
- Spring Boot
- Spring Cloud Gateway
- Netflix Eureka
- Spring Cloud LoadBalancer
- Spring WebFlux
- Maven
- MySQL
- Postman
- Spring Tool Suite

## Service Configuration

| Application | Port |
|---|---|
| Eureka Server | 8761 |
| API Gateway | 8080 |
| Student Service | 8081 |
| Course Service | 8082 |
| Marks Service | 8083 |

## Gateway Routing

| Gateway Path | Destination |
|---|---|
| /api/students/** | lb://STUDENT-SERVICE |
| /api/courses/** | lb://COURSE-SERVICE |
| /api/marks/** | lb://MARKS-SERVICE |

## REST API Endpoints

### Student Service

| Method | Endpoint |
|---|---|
| GET | /api/students |
| GET | /api/students/{id} |
| POST | /api/students |
| PUT | /api/students/{id} |
| DELETE | /api/students/{id} |

### Course Service

| Method | Endpoint |
|---|---|
| GET | /api/courses |
| GET | /api/courses/{id} |
| POST | /api/courses |
| PUT | /api/courses/{id} |
| DELETE | /api/courses/{id} |

### Marks Service

| Method | Endpoint |
|---|---|
| GET | /api/marks |
| GET | /api/marks/{id} |
| GET | /api/marks/student/{studentId} |
| POST | /api/marks |
| PUT | /api/marks/{id} |
| DELETE | /api/marks/{id} |

## Execution Steps

1. Start MySQL Server.
2. Start the Day-09 Eureka Server.
3. Start Student, Course and Marks services.
4. Start the Day-10 API Gateway.
5. Verify service registration at http://localhost:8761.
6. Execute REST API requests through http://localhost:8080 using Postman.

## Direct Access vs Gateway Access

| Direct Access | Gateway Access |
|---|---|
| Multiple entry points | Single entry point |
| Separate service ports | Common Gateway port |
| Direct service communication | Centralized routing |
| Hardcoded service addresses | Discovery-based routing |

## Screenshots

The Screenshots folder contains project configuration, application execution, Eureka registration, REST API testing, discovery-based routing and direct versus Gateway access comparison.

## Learning Outcomes

- Understanding Spring Cloud Gateway architecture.
- Configuring centralized API routing.
- Integrating Gateway with Eureka Service Discovery.
- Understanding Spring Cloud LoadBalancer.
- Performing CRUD operations through an API Gateway.
- Understanding the advantages of Gateway-based microservice architecture.

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Day-wise Lab Practice Exercises
<!-- Day-10 -->
