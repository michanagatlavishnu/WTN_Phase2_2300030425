# Day-06 – API Documentation using OpenAPI

## Objective

To implement and document Student Management REST APIs using Springdoc OpenAPI and Swagger UI.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Hibernate
- Maven
- Springdoc OpenAPI
- Swagger UI
- Spring Tool Suite (STS)

## Exercises Completed

### Exercise 1: OpenAPI Integration

Integrated Springdoc OpenAPI into the Student Management application and configured Swagger UI.

### Exercise 2: REST API Documentation

Documented the following REST API endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Add a new student |
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| PUT | /students/{id} | Update student details |
| DELETE | /students/{id} | Delete a student |

### Exercise 3: API Descriptions and Schemas

Added API descriptions, request parameters, response codes, field descriptions and example values using OpenAPI annotations.

Annotations used:

- @Tag
- @Operation
- @Parameter
- @ApiResponse
- @ApiResponses
- @Schema
- @Content

### Exercise 4: Swagger UI Execution

Executed all CRUD operations directly through Swagger UI and verified the database records using MySQL Workbench.

## Swagger URLs

- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI JSON: http://localhost:8080/v3/api-docs

## Database

Database name: studentdb_day6

Table name: students

## Screenshots

All implementation and execution screenshots are available in the screenshots folder.

## Learning Outcomes

- Integrated OpenAPI with Spring Boot.
- Documented REST API endpoints.
- Understood request parameters and response codes.
- Generated interactive API documentation.
- Tested CRUD operations using Swagger UI.
- Verified database persistence using MySQL.

## Conclusion

Successfully implemented and documented Student Management REST APIs using OpenAPI and Swagger UI as part of the Wipro TalentNext Day-06 hands-on lab exercises.
<!-- Day-06 -->
