\# Day-09 – Netflix OSS and Spring Cloud



\## Objective

To implement microservices architecture using Eureka Discovery Server, Spring Cloud OpenFeign and Spring Cloud LoadBalancer.



\## Exercises

1\. Create a Eureka Discovery Server.

2\. Register Student Service with Eureka.

3\. Register Course Service with Eureka.

4\. Register Marks Service with Eureka.

5\. Verify all registered services through the Eureka dashboard.

6\. Implement service-to-service communication using OpenFeign and Spring Cloud LoadBalancer.



\## Technologies Used

\- Java 21

\- Spring Boot

\- Spring Cloud

\- Netflix Eureka

\- OpenFeign

\- Spring Cloud LoadBalancer

\- Spring Data JPA

\- MySQL

\- Maven

\- Postman

\- Spring Tool Suite



\## Microservices



| Application | Port | Database |

|---|---|---|

| Eureka Server | 8761 | Not required |

| Student Service | 8081 | student\_service\_day9 |

| Course Service | 8082 | course\_service\_day9 |

| Marks Service | 8083 | marks\_service\_day9 |



\## Service-to-Service Communication



Student Service communicates with Course Service using OpenFeign and Spring Cloud LoadBalancer without hardcoding the Course Service URL.



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| GET | /students | Retrieve all students |

| POST | /students | Add student |

| GET | /students/{id} | Retrieve student |

| PUT | /students/{id} | Update student |

| DELETE | /students/{id} | Delete student |

| GET | /courses | Retrieve all courses |

| POST | /courses | Add course |

| GET | /courses/{id} | Retrieve course |

| PUT | /courses/{id} | Update course |

| DELETE | /courses/{id} | Delete course |

| GET | /marks | Retrieve all marks |

| POST | /marks | Add marks |

| GET | /marks/{id} | Retrieve marks |

| GET | /marks/student/{studentId} | Retrieve student marks |

| PUT | /marks/{id} | Update marks |

| DELETE | /marks/{id} | Delete marks |

| GET | /students/{studentId}/courses/{courseId} | Service-to-service communication |



\## Execution

1\. Create the required MySQL databases.

2\. Configure the DB\_PASSWORD environment variable.

3\. Start Eureka Server.

4\. Start Student, Course and Marks services.

5\. Verify service registration at http://localhost:8761.

6\. Test REST APIs using Postman.



\## Screenshots

Implementation, execution, database verification, Eureka registration and OpenFeign testing screenshots are available in the screenshots folder.



\## Learning Outcomes

\- Microservices registration and discovery.

\- Eureka Server configuration.

\- Independent microservices with separate databases.

\- Service-to-service communication using OpenFeign.

\- Discovery-based load balancing.

\- REST API testing using Postman.



\## Developed By

Michanagatla Vishnu



Wipro TalentNext – Day-wise Lab Practice Exercises

