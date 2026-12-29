CREATE DATABASE IF NOT EXISTS day31_studentdb;

USE day31_studentdb;

CREATE TABLE IF NOT EXISTS students (
    student_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    department VARCHAR(255) NOT NULL,
    marks DOUBLE NOT NULL
);

SELECT * FROM students;