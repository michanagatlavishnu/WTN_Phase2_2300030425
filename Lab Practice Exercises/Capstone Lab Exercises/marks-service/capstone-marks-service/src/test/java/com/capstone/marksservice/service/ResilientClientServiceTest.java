package com.capstone.marksservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.Duration;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.marksservice.client.StudentClient;
import com.capstone.marksservice.client.CourseClient;
import com.capstone.marksservice.dto.StudentDTO;
import com.capstone.marksservice.dto.CourseDTO;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

@ExtendWith(MockitoExtension.class)
class ResilientClientServiceTest {

    @Mock
    private StudentClient studentClient;

    @Mock
    private CourseClient courseClient;

    private CircuitBreakerRegistry registry;

    private ResilientClientService service;

    @BeforeEach
    void setUp() {

        CircuitBreakerConfig config =
                CircuitBreakerConfig.custom()
                    .slidingWindowSize(5)
                    .minimumNumberOfCalls(3)
                    .failureRateThreshold(50)
                    .waitDurationInOpenState(
                            Duration.ofSeconds(15))
                    .permittedNumberOfCallsInHalfOpenState(2)
                    .build();

        registry = CircuitBreakerRegistry.of(config);

        service = new ResilientClientService(
                studentClient,
                courseClient,
                registry);
    }

    @Test
    void testStudentServiceSuccess() {

        StudentDTO student = new StudentDTO(
                1L,
                "Vishnu",
                "vishnu@example.com",
                "CSE");

        when(studentClient.getStudentById(1L))
                .thenReturn(student);

        StudentDTO result = service.getStudent(1L);

        assertEquals("Vishnu", result.studentName());

        assertEquals(
                CircuitBreaker.State.CLOSED,
                registry.circuitBreaker("studentService")
                        .getState());
    }

    @Test
    void testCourseServiceSuccess() {

        CourseDTO course = new CourseDTO(
                1L,
                "Java Programming",
                "4 Months");

        when(courseClient.getCourseById(1L))
                .thenReturn(course);

        CourseDTO result = service.getCourse(1L);

        assertEquals(
                "Java Programming",
                result.courseName());
    }

    @Test
    void testStudentServiceFailure() {

        when(studentClient.getStudentById(1L))
                .thenThrow(new RuntimeException(
                        "Student Service unavailable"));

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.getStudent(1L));

        assertEquals(
                HttpStatus.SERVICE_UNAVAILABLE,
                exception.getStatusCode());
    }

    @Test
    void testCourseServiceFailure() {

        when(courseClient.getCourseById(1L))
                .thenThrow(new RuntimeException(
                        "Course Service unavailable"));

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.getCourse(1L));

        assertEquals(
                HttpStatus.SERVICE_UNAVAILABLE,
                exception.getStatusCode());
    }

    @Test
    void testCircuitBreakerOpens() {

        when(studentClient.getStudentById(1L))
                .thenThrow(new RuntimeException(
                        "Service unavailable"));

        for (int i = 0; i < 3; i++) {

            assertThrows(
                    ResponseStatusException.class,
                    () -> service.getStudent(1L));
        }

        CircuitBreaker breaker =
                registry.circuitBreaker("studentService");

        assertEquals(
                CircuitBreaker.State.OPEN,
                breaker.getState());

        assertThrows(
                ResponseStatusException.class,
                () -> service.getStudent(1L));

        // Fourth request must not reach Student Client
        verify(studentClient, times(3))
                .getStudentById(1L);
    }

    @Test
    void testCircuitBreakerRecovery() {

        CircuitBreaker breaker =
                registry.circuitBreaker("studentService");

        breaker.transitionToOpenState();

        // Simulate recovery period without waiting 15 seconds
        breaker.transitionToHalfOpenState();

        StudentDTO student = new StudentDTO(
                1L,
                "Vishnu",
                "vishnu@example.com",
                "CSE");

        when(studentClient.getStudentById(1L))
                .thenReturn(student);

        service.getStudent(1L);
        service.getStudent(1L);

        assertEquals(
                CircuitBreaker.State.CLOSED,
                breaker.getState());
    }
}