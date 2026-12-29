# Day-04 – Exception Handling and REST API Validation

## Objective

To implement custom exception handling, global exception handling and REST API validation in a Spring Boot Student Management application.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Jakarta Bean Validation
- MySQL
- Maven
- Postman
- Spring Tool Suite

## Exercise 1: Custom Exceptions

Implemented the following custom exceptions:

- StudentNotFoundException
- DuplicateStudentException
- InvalidMarksException

## Exercise 2: Global Exception Handling

Implemented centralized exception handling using:

- @ControllerAdvice
- @ExceptionHandler
- ResponseEntity

The application returns structured JSON error responses with appropriate HTTP status codes.

## Exercise 3: REST API Validation

Implemented validation using @Valid and the following annotations:

- @NotBlank – Student name and email cannot be empty.
- @Email – Email must be valid.
- @Min(0) – Minimum marks are 0.
- @Max(100) – Maximum marks are 100.
- @NotNull – Required fields cannot be null.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Add a student |
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |
| GET | /students/validate-marks/{marks} | Validate marks |

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 OK | Successful operation |
| 201 Created | Student created successfully |
| 400 Bad Request | Invalid input or validation failure |
| 404 Not Found | Student does not exist |
| 409 Conflict | Duplicate student ID |

## Database Configuration

- Database: studentdb_day4
- Table: students
- Database server: MySQL
- Application port: 8080

The database password is configured using the DB_PASSWORD environment variable.

## Execution Steps

1. Create the studentdb_day4 database in MySQL.
2. Configure the database credentials.
3. Run Day04Application.java as a Spring Boot application.
4. Test CRUD operations using Postman.
5. Test custom exceptions and validation errors.
6. Verify student records in MySQL Workbench.

## Screenshots

The screenshots folder contains application execution, database creation, CRUD operations, custom exception handling, validation responses and database verification.

## Expected Result

The Student Management application performs CRUD operations, handles custom exceptions and validates student details using appropriate HTTP status codes.
<!-- Day-04 -->
