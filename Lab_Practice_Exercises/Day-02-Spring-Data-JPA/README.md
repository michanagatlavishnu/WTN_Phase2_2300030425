# Day-02 – Spring Data JPA and Database Connectivity

## Exercise 1: Connect Spring Boot with MySQL

- Created a MySQL database named studentdb.
- Configured database connectivity using application.properties.
- Created the Student entity with the required fields.
- Created StudentRepository by extending JpaRepository.
- Implemented CRUD operations using save(), findAll(), findById(), and deleteById().
- Tested REST API endpoints using Postman.

## Exercise 2: Custom Repository Methods

Implemented and tested the following custom repository methods:

- findByDepartment()
- findByStudentName()
- findByMarksGreaterThan()

## Exercise 3: Verify Records in MySQL

- Verified the automatically generated students table.
- Verified inserted, updated, and deleted student records using MySQL Workbench.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- Postman
- Spring Tool Suite 4

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Add student |
| GET | /students | Retrieve all students |
| GET | /students/1 | Retrieve student by ID |
| PUT | /students/1 | Update student |
| DELETE | /students/2 | Delete student |
| GET | /students/department/CSE | Find by department |
| GET | /students/name/Vishnu | Find by name |
| GET | /students/marks/80 | Find by marks greater than 80 |

## Database Configuration

Create a MySQL database named studentdb and configure the DB_PASSWORD environment variable with your local MySQL password before running the application.

## Output

Student records are managed using Spring Data JPA and stored in the MySQL database. CRUD operations and custom repository methods are tested using Postman.

## Screenshots

Execution screenshots and MySQL database verification results are available in the screenshots folder.

<!-- Day-02 -->
