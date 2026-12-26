# Day-31 – Angular Forms and Form Validation

## Objective

Develop a Student Registration System using Angular Template-Driven Forms, Reactive Forms, Spring Boot and MySQL.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- Spring Boot
- Java 21
- Spring Data JPA
- MySQL

## Exercises

- Template-Driven Forms
- Reactive Forms
- FormsModule and ngModel
- ReactiveFormsModule
- FormGroup and FormControl
- FormBuilder and Validators
- Form validation and error messages
- REST API integration
- Student registration and database storage

## Validation Rules

- Student name is required with a minimum of 3 characters.
- Email must be valid.
- Department is required.
- Marks must be between 0 and 100.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /students | Retrieve student records |
| POST | /students | Register a student |

## Database

Database Name: day31_studentdb

Table Name: students

## How to Run

1. Create the MySQL database.
2. Configure the DB_PASSWORD environment variable.
3. Run the Spring Boot backend.
4. Open the student-forms-app folder.
5. Execute npm install and ng serve -o.

Frontend: http://localhost:4200

Backend: http://localhost:8080/students

## Learning Outcomes

- Understanding Angular forms
- Implementing input validation
- Handling form submissions
- Connecting Angular with Spring Boot
- Storing student records in MySQL

## Screenshots

Application execution screenshots are available in the Screenshots folder.

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Day-31
