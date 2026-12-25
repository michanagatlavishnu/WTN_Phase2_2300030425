package com.example.studentservice.service;
import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import com.example.studentservice.model.Student;
import com.example.studentservice.repository.StudentRepository;
import com.example.studentservice.client.CourseClient;
import com.example.studentservice.dto.CourseDTO;
import com.example.studentservice.event.StudentEvent;
import feign.FeignException;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import io.github.resilience4j.circuitbreaker.CallNotPermittedException;
@Service
@Transactional(readOnly = true)
public class StudentService {
    private final StudentRepository repository;
    private final CourseClient courseClient;
    private final CircuitBreaker circuitBreaker;
    private final ApplicationEventPublisher eventPublisher;
    public StudentService(
            StudentRepository repository,
            CourseClient courseClient,
            CircuitBreakerRegistry registry,
            ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.courseClient = courseClient;
        this.circuitBreaker =
                registry.circuitBreaker("courseService");
        this.eventPublisher = eventPublisher;
    }
    // Register a new student and publish an event
    @Transactional
    public Student addStudent(Student student) {
        student.setStudentId(null);
        Student savedStudent = repository.save(student);
        StudentEvent event = new StudentEvent(
                savedStudent.getStudentId(),
                savedStudent.getStudentName(),
                savedStudent.getEmail(),
                savedStudent.getDepartment(),
                "STUDENT_REGISTERED"
        );
        eventPublisher.publishEvent(event);
        return savedStudent;
    }
    // Retrieve all students
    public List<Student> getAllStudents() {
        return repository.findAll();
    }
    // Retrieve student by ID
    public Student getStudentById(Long id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Student not found with ID: " + id));
    }
    // Update student
    @Transactional
    public Student updateStudent(Long id, Student student) {
        Student existingStudent = getStudentById(id);
        existingStudent.setStudentName(
                student.getStudentName());
        existingStudent.setEmail(
                student.getEmail());
        existingStudent.setDepartment(
                student.getDepartment());
        return repository.save(existingStudent);
    }
    // Delete student
    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);

        repository.delete(student);
    }

    // OpenFeign and Resilience4J integration
    public Map<String, Object> getStudentWithCourse(
            Long studentId, Long courseId) {

        Student student = getStudentById(studentId);

        Map<String, Object> response =
                new LinkedHashMap<>();

        response.put("student", student);

        try {

            CourseDTO course =
                    circuitBreaker.executeSupplier(
                            () -> courseClient.getCourseById(courseId));

            response.put("course", course);

            response.put("message",
                    "Course details retrieved successfully");

        } catch (FeignException.NotFound exception) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Course not found with ID: " + courseId);

        } catch (FeignException |
                 CallNotPermittedException exception) {

            response.put("course", null);
            response.put("courseId", courseId);

            response.put("message",
                    "Course Service is temporarily unavailable. "
                    + "Please try again later.");
        }

        response.put("circuitBreakerState",
                circuitBreaker.getState().name());

        return response;
    }

    // Circuit Breaker status
    public Map<String, Object> getCircuitBreakerStatus() {

        CircuitBreaker.Metrics metrics =
                circuitBreaker.getMetrics();

        Map<String, Object> status =
                new LinkedHashMap<>();

        status.put("name", circuitBreaker.getName());

        status.put("state",
                circuitBreaker.getState().name());

        status.put("failureRate",
                metrics.getFailureRate());

        status.put("successfulCalls",
                metrics.getNumberOfSuccessfulCalls());

        status.put("failedCalls",
                metrics.getNumberOfFailedCalls());

        status.put("bufferedCalls",
                metrics.getNumberOfBufferedCalls());

        status.put("notPermittedCalls",
                metrics.getNumberOfNotPermittedCalls());

        return status;
    }
}
