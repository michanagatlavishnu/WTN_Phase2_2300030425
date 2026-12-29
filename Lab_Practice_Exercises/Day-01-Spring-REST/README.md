Wipro TalentNext – Day-wise Lab Practice Exercises

Day 01 – Backend Hands-on Lab Exercises

Spring REST API Fundamentals

Concepts: Spring REST, HTTP methods, REST architecture.

Exercise 1: Create a Spring Boot Student Management Application

Requirements

1. Create a Spring Boot project.
2. Create a Student class with the following attributes:
   - studentId
   - studentName
   - department
   - email
   - marks
3. Create a StudentController.
4. Implement the required REST API endpoints.

REST API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve a student by ID |
| POST | /students | Add a new student |
| PUT | /students/{id} | Update student details |
| DELETE | /students/{id} | Delete a student |

Technologies Used

- Java
- Spring Boot
- Spring Web
- Maven
- Spring Tool Suite 4
- Postman

Implementation

- Created the Student model class.
- Implemented StudentController.
- Implemented all five REST API endpoints.
- Used ArrayList for temporary student data storage.

Screenshots

REST API execution screenshots are available in the `screenshots` folder.

Result

Successfully implemented the Student Management application with all five required REST API endpoints using Spring Boot.

<!-- Day-01 -->
