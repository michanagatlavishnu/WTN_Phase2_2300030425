package com.example.studentmanagement.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.service.StudentService;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    // GET all students
    @GetMapping
    public List<Student> getAllStudents() {

        return service.getAllStudents();
    }

    // GET student by ID
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Integer id) {

        return service.getStudentById(id);
    }

    // POST student
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        return new ResponseEntity<>(
                service.addStudent(student),
                HttpStatus.CREATED);
    }

    // PUT student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Integer id,
            @Valid @RequestBody Student student) {

        return service.updateStudent(id, student);
    }

    // DELETE student
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable Integer id) {

        service.deleteStudent(id);

        return ResponseEntity.ok(
                "Student deleted successfully");
    }

    // Demonstrate custom marks exception
    @GetMapping("/validate-marks/{marks}")
    public ResponseEntity<String> validateMarks(
            @PathVariable Double marks) {

        service.validateMarks(marks);

        return ResponseEntity.ok("Marks are valid");
    }
}