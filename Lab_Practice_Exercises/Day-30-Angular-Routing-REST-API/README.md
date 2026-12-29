# Day-30 – Angular Routing and REST API Integration

## Objective

Develop a full-stack Student Management System using Angular, Spring Boot REST APIs and MySQL.

## Technologies Used

- Angular
- TypeScript
- HTML and CSS
- Spring Boot
- Java 21
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- Visual Studio Code
- Spring Tool Suite

## Exercises Completed

- Angular routing and navigation
- RouterLink and RouterOutlet
- Dynamic route parameters
- HttpClient integration
- REST API communication
- Full-stack CRUD operations
- Form validation
- API error handling
- MySQL database integration

## Application Features

- Home page
- Student dashboard
- Student registration
- View student details
- Update student records
- Delete student records
- Dynamic statistics
- Permanent database storage
- Page not found handling

## Angular Routes

| Route | Description |
|---|---|
| /home | Home page |
| /students | Student dashboard |
| /students/:id | Student details |
| /add-student | Student registration |
| /edit-student/:id | Update student |
| /** | Page not found |

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /students | Get all students |
| GET | /students/{id} | Get student by ID |
| POST | /students | Register student |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |

## Database

Database Name: day30_studentdb

Table Name: students

Database setup script is available in the Database folder.

## How to Run

### Backend

1. Import student-backend into Spring Tool Suite.
2. Create the MySQL database.
3. Configure the DB_PASSWORD environment variable.
4. Run as Spring Boot App.

Backend URL: http://localhost:8080/students

### Frontend

```bash
cd student-frontend
npm install
ng serve -o
```

Frontend URL: http://localhost:4200

## Learning Outcomes

- Angular routing and dynamic navigation
- HttpClient and Observables
- Frontend and backend communication
- REST API integration
- Full-stack application development
- Database persistence

## Screenshots

Execution screenshots are available in the Screenshots folder.

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Day-30
