CREATE DATABASE IF NOT EXISTS day22_studentdb;

USE day22_studentdb;

CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    marks DOUBLE NOT NULL
);

-- Sample student records
INSERT INTO students
(student_name, email, department, marks)
VALUES
('Vishnu', 'vishnu@example.com', 'CSE', 85),
('Rahul', 'rahul@example.com', 'ECE', 90),
('Priya', 'priya@example.com', 'AIML', 92),
('Sneha', 'sneha@example.com', 'IT', 88),
('Arjun', 'arjun@example.com', 'CSE', 95);

-- Display all student records
SELECT * FROM students;