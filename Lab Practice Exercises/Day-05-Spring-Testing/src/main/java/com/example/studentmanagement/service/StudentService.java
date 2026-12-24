package com.example.studentmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.exception.StudentNotFoundException;
import com.example.studentmanagement.exception.DuplicateStudentException;
import com.example.studentmanagement.exception.InvalidMarksException;

@Service
public class StudentService {

    private final StudentRepository repository;

    public StudentService(StudentRepository repository) {
        this.repository = repository;
    }

    // Add student
    public Student addStudent(Student student) {

        if (repository.existsById(student.getStudentId())) {
            throw new DuplicateStudentException(
                "Student already exists with ID: "
                + student.getStudentId());
        }

        validateMarks(student.getMarks());

        return repository.save(student);
    }

    // Get all students
    public List<Student> getAllStudents() {

        return repository.findAll();
    }

    // Get student by ID
    public Student getStudentById(Integer id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new StudentNotFoundException(
                        "Student not found with ID: " + id));
    }

    // Update student
    public Student updateStudent(Integer id, Student student) {

        Student existing = getStudentById(id);

        validateMarks(student.getMarks());

        existing.setStudentName(student.getStudentName());
        existing.setDepartment(student.getDepartment());
        existing.setEmail(student.getEmail());
        existing.setMarks(student.getMarks());

        return repository.save(existing);
    }

    // Delete student
    public void deleteStudent(Integer id) {

        Student student = getStudentById(id);

        repository.delete(student);
    }

    // Validate marks
    public void validateMarks(Double marks) {

        if (marks == null || !Double.isFinite(marks)
                || marks < 0 || marks > 100) {

            throw new InvalidMarksException(
                "Marks must be between 0 and 100");
        }
    }
}