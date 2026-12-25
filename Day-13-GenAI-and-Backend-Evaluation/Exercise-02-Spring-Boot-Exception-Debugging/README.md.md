\# Exercise 2 – Spring Boot Exception and Debugging using GenAI



\## Objective

To use Generative AI to understand a Spring Boot exception, identify its possible causes and generate debugging solutions.



\## Tools Used

\- ChatGPT

\- Spring Boot

\- Spring Data JPA

\- Hibernate

\- MySQL

\- Spring Tool Suite



\## Exception Analyzed



```text

java.sql.SQLException: Access denied for user

'root'@'localhost' (using password: YES)



SQL Error: 1045

SQLState: 28000

```



\## Possible Root Causes

\- Incorrect database credentials

\- Missing or incorrect environment variables

\- Insufficient database permissions

\- Incorrect datasource configuration

\- MySQL authentication failure



\## AI-Generated Debugging Steps

1\. Check the MySQL service.

2\. Verify database credentials.

3\. Verify the database configuration.

4\. Correct application.properties.

5\. Configure the DB\_PASSWORD environment variable.

6\. Restart the Spring Boot application.

7\. Verify the application startup logs.

8\. Test REST API endpoints using Postman.

9\. Verify database records.



\## Concepts Covered

\- Spring Boot exception analysis

\- Database authentication

\- Datasource configuration

\- Environment variables

\- Debugging and troubleshooting

\- Secure password management

\- Exception prevention



\## Screenshots

The Screenshots folder contains evidence of the GenAI prompt, exception explanation, root causes, debugging procedures, troubleshooting table and recommended solutions.



\## Outcome

Successfully used Generative AI to analyze a Spring Boot database authentication exception and generate systematic debugging steps and prevention techniques.



The suggested solutions were documented as part of this exercise. Actual debugging execution was not performed as part of this GenAI analysis.



\## Author

Michanagatla Vishnu

