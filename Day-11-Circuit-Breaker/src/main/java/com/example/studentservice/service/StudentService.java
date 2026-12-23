package com.example.studentservice.service;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentservice.model.Student;
import com.example.studentservice.repository.StudentRepository;
import com.example.studentservice.client.CourseClient;
import com.example.studentservice.dto.CourseDTO;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final CourseClient courseClient;
    private final CircuitBreaker circuitBreaker;

    public StudentService(
            StudentRepository repository,
            CourseClient courseClient,
            CircuitBreakerRegistry registry) {

        this.repository = repository;
        this.courseClient = courseClient;

        this.circuitBreaker =
                registry.circuitBreaker("courseService");
    }

    public Student addStudent(Student student) {
        student.setStudentId(null);
        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"));
    }

    public Student updateStudent(
            Long id, Student student) {

        Student existing = getStudentById(id);

        existing.setStudentName(student.getStudentName());
        existing.setEmail(student.getEmail());
        existing.setDepartment(student.getDepartment());

        return repository.save(existing);
    }

    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        repository.delete(student);
    }

    // Circuit Breaker implementation
    public Map<String, Object> getStudentWithCourse(
            Long studentId, Long courseId) {

        Student student = getStudentById(studentId);

        try {

            CourseDTO course = circuitBreaker.executeSupplier(
                () -> courseClient.getCourseById(courseId)
            );

            Map<String, Object> response =
                    new LinkedHashMap<>();

            response.put("student", student);
            response.put("course", course);
            response.put("message",
                    "Course Service is available");
            response.put("circuitBreakerState",
                    circuitBreaker.getState().name());

            return response;

        } catch (RuntimeException ex) {

            return courseFallback(student, courseId);
        }
    }

    // Fallback method
    public Map<String, Object> courseFallback(
            Student student, Long courseId) {

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("student", student);
        response.put("courseId", courseId);
        response.put("course", null);
        response.put("message",
                "Course information is temporarily unavailable. Please try again later.");
        response.put("circuitBreakerState",
                circuitBreaker.getState().name());

        return response;
    }

    // Circuit Breaker status
    public Map<String, Object> getCircuitBreakerStatus() {

        Map<String, Object> status =
                new LinkedHashMap<>();

        status.put("name", circuitBreaker.getName());
        status.put("state",
                circuitBreaker.getState().name());

        status.put("failureRate",
                circuitBreaker.getMetrics().getFailureRate());

        status.put("successfulCalls",
                circuitBreaker.getMetrics()
                        .getNumberOfSuccessfulCalls());

        status.put("failedCalls",
                circuitBreaker.getMetrics()
                        .getNumberOfFailedCalls());

        status.put("bufferedCalls",
                circuitBreaker.getMetrics()
                        .getNumberOfBufferedCalls());

        status.put("notPermittedCalls",
                circuitBreaker.getMetrics()
                        .getNumberOfNotPermittedCalls());

        return status;
    }
}