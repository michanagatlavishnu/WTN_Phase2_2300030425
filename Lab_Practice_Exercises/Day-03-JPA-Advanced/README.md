# Day-03 – Spring Data JPA Advanced Operations

## Exercise 1: Pagination and Sorting

- Implemented pagination using Pageable and PageRequest.
- Retrieved student records page by page.
- Sorted students by name in ascending order.
- Sorted students by marks in descending order.
- Retrieved students based on their department.

## Exercise 2: Entity Relationships

Implemented the following JPA entity relationships:

- One-to-One: Student and Address.
- One-to-Many: Department and Students.
- Many-to-Many: Students and Courses.

## Exercise 3: Custom JPQL Queries

- Retrieve students scoring above specified marks.
- Retrieve students within a specified marks range.
- Calculate average student marks.
- Retrieve students based on department using JPQL.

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
| POST | /departments | Create department |
| GET | /departments | Retrieve departments |
| POST | /courses | Create course |
| GET | /courses | Retrieve courses |
| POST | /students | Add student with relationships |
| GET | /students | Retrieve all students |
| GET | /students/1 | Retrieve student by ID |
| GET | /students/page?page=0&size=2 | Pagination |
| GET | /students/sort/name | Sort by name |
| GET | /students/sort/marks | Sort by marks |
| GET | /students/department/CSE | Filter by department |
| GET | /students/jpql/marks/80 | Retrieve students above 80 marks |
| GET | /students/jpql/range?min=70&max=90 | Retrieve students within marks range |
| GET | /students/jpql/average | Calculate average marks |
| GET | /students/jpql/department/CSE | Filter department using JPQL |

## Database Configuration

Database Name: studentdb_day3

Database Tables:

- students
- addresses
- departments
- courses
- student_courses

Configure the DB_PASSWORD environment variable with your MySQL password before running the application.

## Execution

1. Create the studentdb_day3 database in MySQL.
2. Configure the database connection.
3. Run Day03Application.java as a Spring Boot application.
4. Test the REST APIs using Postman.
5. Verify the records using MySQL Workbench.

## Expected Output

Pagination, sorting, entity relationships and custom JPQL queries are demonstrated using Spring Data JPA and MySQL.

## Screenshots

Application execution, Postman API testing and MySQL database verification screenshots are available in the screenshots folder.
<!-- Day-03 -->
