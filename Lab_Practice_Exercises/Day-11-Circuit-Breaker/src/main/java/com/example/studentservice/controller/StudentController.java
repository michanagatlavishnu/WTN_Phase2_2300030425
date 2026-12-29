package com.example.studentservice.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.example.studentservice.model.Student;
import com.example.studentservice.service.StudentService;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.addStudent(student));
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return service.getAllStudents();
    }

    @GetMapping("/{id}")
    public Student getStudentById(
            @PathVariable("id") Long id) {

        return service.getStudentById(id);
    }

    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable("id") Long id,
            @Valid @RequestBody Student student) {

        return service.updateStudent(id, student);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable("id") Long id) {

        service.deleteStudent(id);

        return ResponseEntity.ok(
                "Student deleted successfully");
    }

    // Student and Course communication
    @GetMapping("/{studentId}/courses/{courseId}")
    public Map<String, Object> getStudentWithCourse(
            @PathVariable("studentId") Long studentId,
            @PathVariable("courseId") Long courseId) {

        return service.getStudentWithCourse(
                studentId, courseId);
    }

    // Circuit Breaker monitoring
    @GetMapping("/circuit-breaker/status")
    public Map<String, Object> getCircuitBreakerStatus() {

        return service.getCircuitBreakerStatus();
    }
}