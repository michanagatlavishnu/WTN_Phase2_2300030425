# Day-08: Convert Monolith into Microservices

## Objective

To convert the monolithic Student Management System into independent microservices using Spring Boot and MySQL.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Spring REST API
- Hibernate
- MySQL
- Maven
- Postman
- Spring Tool Suite (STS)

## Microservices Implemented

| Microservice | Port | Database |
|---|---|---|
| Student Service | 8081 | student_service_db |
| Course Service | 8082 | course_service_db |
| Marks Service | 8083 | marks_service_db |

## Exercise 1: Student Service

Implemented an independent Student Service to manage student details.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Add student |
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |

## Exercise 2: Course Service

Implemented an independent Course Service to manage course details.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /courses | Add course |
| GET | /courses | Retrieve all courses |
| GET | /courses/{id} | Retrieve course by ID |
| PUT | /courses/{id} | Update course |
| DELETE | /courses/{id} | Delete course |

## Exercise 3: Marks Service

Implemented an independent Marks Service to manage student marks using student and course IDs.

### REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /marks | Add marks |
| GET | /marks | Retrieve all marks |
| GET | /marks/{id} | Retrieve marks by ID |
| GET | /marks/student/{studentId} | Retrieve marks by student ID |
| PUT | /marks/{id} | Update marks |
| DELETE | /marks/{id} | Delete marks |

## Microservices Architecture

![Microservices Architecture](screenshots/27_Microservices_Architecture_Diagram.png)

Each microservice contains its own model, repository, service, controller and MySQL database.

## Testing

All three microservices are tested independently using Postman. Database records are verified using MySQL Workbench.

## How to Run

1. Create the three MySQL databases.
2. Configure the DB_PASSWORD environment variable for each application.
3. Run Student Service on port 8081.
4. Run Course Service on port 8082.
5. Run Marks Service on port 8083.
6. Test the REST API endpoints using Postman.

## Learning Outcomes

- Understood microservices architecture.
- Converted a monolithic application into independent services.
- Implemented REST APIs using Spring Boot.
- Configured separate databases for each microservice.
- Tested microservices independently using Postman.
- Understood separation of responsibilities and independent deployment.

## Result

The Student Management System was converted into three independent microservices with separate ports, databases and REST API endpoints.

## Author

Michanagatla Vishnu

Wipro TalentNext – Day-wise Lab Practice Exercises

<!-- Day-08 -->
