package com.example.studentservice.controller;
import java.util.List;
import java.util.Map;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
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
    @ResponseStatus(HttpStatus.CREATED)
    public Student addStudent(
            @Valid @RequestBody Student student) {
        return service.addStudent(student);
    }
    @GetMapping
    public List<Student> getAllStudents() {
        return service.getAllStudents();
    }
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return service.getStudentById(id);
    }
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody Student student) {
        return service.updateStudent(id, student);
    }
    @DeleteMapping("/{id}")
    public String deleteStudent(@PathVariable Long id) {
        service.deleteStudent(id);
        return "Student deleted successfully";
    }
    @GetMapping("/{studentId}/courses/{courseId}")
    public Map<String, Object> getStudentWithCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        return service.getStudentWithCourse(
                studentId, courseId);
    }
    @GetMapping("/circuit-breaker/status")
    public Map<String, Object> getCircuitBreakerStatus() {
        return service.getCircuitBreakerStatus();
    }
}