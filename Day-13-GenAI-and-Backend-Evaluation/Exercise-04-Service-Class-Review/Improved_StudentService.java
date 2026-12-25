package com.example.studentmanagement.service;

import java.util.List;

import jakarta.persistence.EntityManager;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Validator;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.exception.StudentNotFoundException;
import com.example.studentmanagement.exception.DuplicateStudentException;
import com.example.studentmanagement.exception.InvalidMarksException;

@Service
@Transactional(readOnly = true)
public class StudentService {

    private static final Logger logger =
            LoggerFactory.getLogger(StudentService.class);

    private final StudentRepository studentRepository;
    private final EntityManager entityManager;
    private final Validator validator;

    public StudentService(
            StudentRepository studentRepository,
            EntityManager entityManager,
            Validator validator) {

        this.studentRepository = studentRepository;
        this.entityManager = entityManager;
        this.validator = validator;
    }

    // Create a new student
    @Transactional
    public Student addStudent(Student student) {

        validateStudentObject(student);
        validateStudentId(student.getStudentId());
        validateStudentDetails(student);

        Integer id = student.getStudentId();

        if (studentRepository.existsById(id)) {
            throw new DuplicateStudentException(
                    "Student already exists with ID: " + id);
        }

        entityManager.persist(student);
        entityManager.flush();

        logger.debug("Student insert completed for ID: {}", id);

        return student;
    }

    // Retrieve all students
    public List<Student> getAllStudents() {

        return studentRepository.findAll();
    }

    // Retrieve a student by ID
    public Student getStudentById(Integer id) {

        validateStudentId(id);

        return studentRepository.findById(id)
                .orElseThrow(() ->
                        new StudentNotFoundException(
                                "Student not found with ID: " + id));
    }

    // Update an existing student
    @Transactional
    public Student updateStudent(
            Integer id, Student student) {

        validateStudentId(id);
        validateStudentObject(student);

        Student existing = getStudentById(id);

        validateMarks(student.getMarks());

        existing.setStudentName(student.getStudentName());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());

        validateStudentDetails(existing);

        logger.debug("Student update prepared for ID: {}", id);

        return existing;
    }

    // Delete an existing student
    @Transactional
    public void deleteStudent(Integer id) {

        Student student = getStudentById(id);

        studentRepository.delete(student);

        logger.debug("Student deletion requested for ID: {}", id);
    }

    // Validate student object
    private void validateStudentObject(Student student) {

        if (student == null) {
            throw new IllegalArgumentException(
                    "Student details must not be null");
        }
    }

    // Validate student ID
    private void validateStudentId(Integer id) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Student ID must not be null");
        }
    }

    // Validate student details
    private void validateStudentDetails(Student student) {

        validateMarks(student.getMarks());

        var violations = validator.validate(student);

        if (!violations.isEmpty()) {
            throw new ConstraintViolationException(violations);
        }
    }

    // Validate student marks
    public void validateMarks(Double marks) {

        if (marks == null
                || !Double.isFinite(marks)
                || marks < 0
                || marks > 100) {

            throw new InvalidMarksException(
                    "Marks must be between 0 and 100");
        }
    }
}