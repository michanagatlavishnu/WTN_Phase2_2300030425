# Day-22 – ReactJS Evaluation and Backend Integration

## Objective

Develop a full stack Student Management System by integrating React JS with Spring Boot REST APIs and MySQL.

## Technologies Used

- React JS
- JavaScript
- Fetch API
- Spring Boot
- Java 21
- Spring Data JPA
- Hibernate
- MySQL
- HTML and CSS
- Vite

## Exercises

### Exercise 1 – Backend Integration
Connected React frontend with Spring Boot REST APIs using Fetch API.

### Exercise 2 – Student Management Operations
Implemented:
- Student Registration
- Student List
- Student Update
- Student Delete
- Student Search

### Exercise 3 – Loading and Error Handling
Implemented loading indicators, form validation, success messages and API error handling.

### Exercise 4 – React Mini Project
Developed a full stack Student Management System with a dashboard and MySQL database connectivity.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| POST | /students | Register student |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |

## Database

Database Name: day22_studentdb

Table Name: students

## How to Run

1. Execute the database SQL script in MySQL Workbench.
2. Configure the DB_PASSWORD environment variable.
3. Run student-backend as a Spring Boot application.
4. Open student-frontend in CMD.
5. Execute npm install.
6. Execute npm run dev -- --port 5173 --strictPort.

Frontend: http://localhost:5173

Backend: http://localhost:8080/students

## Learning Outcomes

- Full stack application development
- REST API integration
- CRUD operations
- React components and state management
- MySQL database connectivity
- Form validation
- Loading and error handling

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Day-22
