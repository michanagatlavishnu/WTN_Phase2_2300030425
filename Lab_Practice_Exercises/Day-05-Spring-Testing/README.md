# Day-05 – Spring Testing and Mocking

## Objective

To understand and implement unit testing, Mockito mocking, and REST API testing in a Spring Boot Student Management application.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Maven
- JUnit
- Mockito
- MockMvc
- Spring Tool Suite (STS)

## Exercises Implemented

### Exercise 1 – JUnit Testing

Created JUnit test cases for the StudentService class to verify student management operations.

### Exercise 2 – Service Layer Testing

Implemented test cases for:

- Student creation
- Retrieving all students
- Retrieving students by ID
- Updating students
- Deleting students
- Student not found exception
- Duplicate student exception
- Invalid marks exception

### Exercise 3 – Mockito Mocking

Used Mockito to mock repository dependencies and test service methods independently.

Mockito annotations and methods used:

- @Mock
- @InjectMocks
- when()
- thenReturn()
- thenThrow()
- verify()

### Exercise 4 – REST API Testing Using MockMvc

Implemented controller-layer tests using MockMvc and a mocked StudentService.

Tested student creation, retrieval, updating, deletion, exception handling, and input validation.

## Test Cases

| Test Class | Number of Tests |
|---|---:|
| StudentServiceTest | 8 |
| StudentControllerTest | 10 |
| Application Context Test | 1 |
| Total | 19 |

## Screenshots

All execution screenshots are available in the screenshots folder.

1. Database Creation
2. Application Running
3. Students Table Created
4. JUnit and Mockito Test Results
5. MockMvc Test Results
6. Maven Test Results

## How to Run

Create a MySQL database named studentdb_day5 and configure the DB_PASSWORD environment variable.

Run the application using Spring Boot App in STS.

Execute all test cases using Maven:

`mvn test`

## Learning Outcomes

- Writing unit tests using JUnit.
- Mocking dependencies using Mockito.
- Testing service layer business logic.
- Testing REST API endpoints using MockMvc.
- Verifying HTTP status codes and JSON responses.
- Testing exceptions and input validation.

## Conclusion

Implemented Spring Boot testing using JUnit, Mockito, and MockMvc to verify the functionality and reliability of the Student Management application.
<!-- Day-05 -->
