\# Exercise 3 – Generate Sample SQL Queries and Verify Their Correctness



\## Objective

To use Generative AI to generate sample SQL queries for a Student Management System and verify their correctness using MySQL Workbench.



\## Tools Used

\- ChatGPT

\- MySQL 8.0

\- MySQL Workbench



\## Database Details

\- Database Name: genai\_studentdb

\- Table Name: students

\- Sample Records: 10



\## Table Structure



| Column | Data Type |

|---|---|

| student\_id | INT PRIMARY KEY |

| student\_name | VARCHAR(100) |

| department | VARCHAR(50) |

| email | VARCHAR(100) |

| marks | DOUBLE |



\## SQL Operations Covered

1\. Database and table creation

2\. INSERT records

3\. SELECT records

4\. WHERE condition

5\. ORDER BY

6\. AND and OR operators

7\. LIKE operator

8\. BETWEEN operator

9\. Aggregate functions – COUNT, SUM, AVG, MIN and MAX

10\. GROUP BY

11\. HAVING clause

12\. UPDATE records

13\. DELETE records

14\. Subqueries



\## Expected Verification Results



| Operation | Expected Result |

|---|---|

| INSERT | 10 student records |

| COUNT | 10 students |

| SUM | 788 |

| AVG | 78.8 |

| MIN | 60 |

| MAX | 95 |

| UPDATE | Vishnu's marks changed from 85 to 90 |

| DELETE | Pooja's record removed |

| Final student count | 9 students |



\## Files

\- student\_queries.sql – SQL queries

\- Screenshots – GenAI response and MySQL Workbench verification evidence

\- README.md – Exercise documentation



\## Outcome

Generative AI was used to generate SQL queries covering database creation, CRUD operations, filtering, sorting, aggregate functions, grouping and subqueries.



A separate database was used to protect existing project databases. The generated queries and expected results were documented for practical verification using MySQL Workbench.



\## Author

Michanagatla Vishnu

