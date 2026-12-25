# Exercise 1 – REST API Test Cases using GenAI

## Objective
To use Generative AI to generate sample REST API test cases for a Spring Boot Student Management application.

## Tools Used
- ChatGPT
- Spring Boot REST API

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| POST | /students | Create a student |
| PUT | /students/{id} | Update a student |
| DELETE | /students/{id} | Delete a student |

## Generated Test Cases

| Category | Test Cases |
|---|---:|
| GET All Students | 4 |
| GET Student by ID | 6 |
| POST | 22 |
| Boundary Value Analysis | 10 |
| PUT | 17 |
| DELETE | 7 |
| Integration Testing | 9 |
| **Total** | **75** |

## Concepts Covered
- Positive and negative testing
- Input validation
- Boundary value analysis
- Duplicate student ID handling
- Student not found scenarios
- HTTP status codes
- Integration testing

## Screenshots
The Screenshots folder contains 10 screenshots demonstrating the GenAI prompt and generated REST API test cases.

## Outcome
Successfully used Generative AI to design 75 sample REST API test cases covering CRUD operations, validation and exception handling. Actual API execution is outside the scope of this exercise.

## Author
Michanagatla Vishnu