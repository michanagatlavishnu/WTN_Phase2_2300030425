# Day-12 – Event-Driven Microservices using Apache Kafka

## Objective

To understand and implement event-driven communication between microservices using Apache Kafka.

## Technologies Used

- Java 21
- Spring Boot
- Spring Data JPA
- Apache Kafka
- MySQL
- Maven
- Postman
- Spring Tool Suite (STS)

## Exercises

1. Set up Apache Kafka and start the broker.
2. Create a Kafka topic named `student-events`.
3. Create a Kafka Producer.
4. Send a student registration event.
5. Create a Kafka Consumer.
6. Receive and display the student registration event.
7. Integrate Kafka with Student Service and Marks Service.

## Microservices

| Service | Port | Database |
|---|---|---|
| Student Service | 8081 | student_service_day12 |
| Marks Service | 8083 | marks_service_day12 |
| Apache Kafka | 9092 | — |

## Kafka Configuration

- Topic: student-events
- Partitions: 1
- Replication Factor: 1
- Consumer Group: marks-service-group
- Event Type: STUDENT_REGISTERED
- Message Format: JSON

## Student Service API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /students | Register a student and publish an event |
| GET | /students | Retrieve all students |
| GET | /students/{id} | Retrieve student by ID |
| PUT | /students/{id} | Update student |
| DELETE | /students/{id} | Delete student |

## Marks Service API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /marks | Add marks |
| GET | /marks | Retrieve all marks |
| GET | /marks/{id} | Retrieve marks by ID |
| GET | /marks/student/{studentId} | Retrieve marks by student ID |
| PUT | /marks/{id} | Update marks |
| DELETE | /marks/{id} | Delete marks |
| GET | /marks/registered-students | Display received student registration events |

## Event-Driven Workflow

Student Registration → Student Service → Kafka Producer → student-events Topic → Kafka Consumer → Marks Service

When a student is registered, Student Service saves the student details in MySQL and publishes a registration event to Kafka. Marks Service consumes the event and displays the received student information.

Received registration events are maintained in memory, while marks records are stored in MySQL.

## Screenshots

The Screenshots folder contains the execution results, Kafka configuration, producer and consumer outputs, Postman API tests, database verification and architecture diagram.

## Learning Outcomes

- Understanding event-driven microservices.
- Configuring Apache Kafka and topics.
- Implementing Kafka Producer and Consumer.
- Understanding asynchronous communication.
- Integrating independent microservices using Kafka.
- Testing REST APIs using Postman.

## Conclusion

The Student Service and Marks Service demonstrate asynchronous communication using Apache Kafka. Student registration events are published by the producer and received by the consumer.

## Developed By

Michanagatla Vishnu

Wipro TalentNext – Full Stack Development Lab Practice

<!-- Day-12 -->
