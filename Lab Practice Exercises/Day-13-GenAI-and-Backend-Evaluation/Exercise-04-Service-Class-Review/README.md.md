\# Exercise 4 – Spring Boot Service Class Review using GenAI



\## Objective

To use Generative AI to review an existing Spring Boot service class, identify potential issues and recommend improvements.



\## Tools Used

\- ChatGPT

\- Spring Tool Suite

\- Java 21

\- Spring Boot

\- Spring Data JPA

\- Hibernate

\- MySQL



\## Class Reviewed

StudentService.java from the Student Management application.



\## Review Criteria

1\. Code quality and readability

2\. Dependency injection

3\. CRUD operations

4\. Input validation

5\. Exception handling

6\. Duplicate student handling

7\. Transaction management

8\. Database performance

9\. SOLID principles

10\. Security and maintainability

11\. Unit testing and testability



\## Existing Strengths

\- Constructor-based dependency injection

\- Complete CRUD operations

\- Custom exception handling

\- Duplicate student ID validation

\- Marks validation

\- Separation of concerns



\## Recommended Improvements

\- Student object and ID validation

\- Jakarta Bean Validation

\- Service-level transaction management

\- Read-only transactions

\- Insert-only student creation

\- Hibernate dirty checking

\- SLF4J logging

\- Improved exception handling

\- Pagination

\- Additional unit and integration testing



\## Original vs Improved Code



| Feature | Original | Improved |

|---|---|---|

| CRUD operations | Available | Preserved |

| Input validation | Basic | Extended |

| Transactions | Repository defaults | Service-level transactions |

| Duplicate handling | Basic ID check | Insert-only persistence |

| Logging | Not available | SLF4J |

| Update operation | Repository save | Hibernate dirty checking |

| Pagination | Not available | Optional recommendation |



\## Files

\- Original\_StudentService.java – Original service class

\- Improved\_StudentService.java – AI-generated improved service class

\- Screenshots – Code review and improvement evidence

\- README.md – Exercise documentation



\## Outcome

Successfully used Generative AI to review a Spring Boot service class and identify improvements related to code quality, validation, transaction management, database performance and maintainability.



The improved code was documented for comparison. It was not implemented, compiled or tested in the existing application.



\## Author

Michanagatla Vishnu

