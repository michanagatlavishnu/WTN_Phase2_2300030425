# Day-07 – Introduction to Microservices

## Objective

To develop a monolithic Student Management application and understand module dependencies, monolithic architecture and microservices architecture.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- MySQL
- Hibernate
- Maven
- Postman
- Spring Tool Suite (STS)

## Exercise 1: Monolithic Student Management Application

Developed a single Spring Boot application containing four modules:

- Student Module
- Course Module
- Marks Module
- Department Module

Each module contains an entity, repository, service and REST controller. All modules run within a single application and share one MySQL database.

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /departments | Add department |
| GET | /departments | Retrieve all departments |
| GET | /departments/{id} | Retrieve department by ID |
| POST | /students | Add student |
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| POST | /courses | Add course |
| GET | /courses | Retrieve all courses |
| GET | /courses/{id} | Retrieve course by ID |
| POST | /marks | Add marks |
| GET | /marks | Retrieve all marks |
| GET | /marks/{id} | Retrieve marks by ID |
| GET | /marks/student/{studentId} | Retrieve marks by student ID |

## Exercise 2: Module Dependencies

- Student Module depends on Department Module.
- Course Module depends on Department Module.
- Marks Module depends on Student and Course Modules.
- Department Module does not depend on other modules.

The dependencies are implemented using constructor injection and JPA entity relationships.

![Module Dependencies](screenshots/19_Module_Dependencies_Diagram.png)

## Exercise 3: Monolithic Architecture

All four modules are integrated into a single Spring Boot application running on port 8080. The application uses a shared MySQL database.

![Monolithic Architecture](screenshots/18_Monolithic_Architecture_Diagram.png)

## Exercise 4: Monolithic vs Microservices Architecture

| Monolithic | Microservices |
|---|---|
| Single application | Multiple independent services |
| Single deployment | Independent deployments |
| Typically shared database | Independently managed databases |
| Direct method calls | API or message-based communication |
| Entire application scaling | Individual service scaling |
| Simpler initial development | More complex infrastructure |

![Architecture Comparison](screenshots/20_Monolithic_vs_Microservices.png)

## Database Configuration

Database: studentdb_day7

Tables:

- departments
- students
- courses
- marks

Application port: 8080

Configure the DB_PASSWORD environment variable with the local MySQL password before running the application.

## Testing and Verification

REST API operations are tested using Postman. Database records and relationships are verified using MySQL Workbench.

## Screenshots

Implementation, application execution, Postman testing, database verification and architecture diagrams are available in the screenshots folder.

## Learning Outcomes

- Understood monolithic application architecture.
- Developed four integrated application modules.
- Implemented dependencies between modules.
- Configured database relationships using JPA.
- Understood the differences between monolithic and microservices architectures.
- Prepared the application for migration into microservices.

## Conclusion

Successfully developed a monolithic Student Management application as part of the Wipro TalentNext Day-07 hands-on lab exercises.
<!-- Day-07 -->
