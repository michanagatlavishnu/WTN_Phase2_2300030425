package com.capstone.marksservice.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.marksservice.client.StudentClient;
import com.capstone.marksservice.client.CourseClient;
import com.capstone.marksservice.dto.StudentDTO;
import com.capstone.marksservice.dto.CourseDTO;

import feign.FeignException;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

@Service
public class ResilientClientService {

    private final StudentClient studentClient;
    private final CourseClient courseClient;
    private final CircuitBreakerRegistry registry;

    public ResilientClientService(
            StudentClient studentClient,
            CourseClient courseClient,
            CircuitBreakerRegistry registry) {

        this.studentClient = studentClient;
        this.courseClient = courseClient;
        this.registry = registry;
    }

    public StudentDTO getStudent(Long id) {

        try {
            return registry.circuitBreaker("studentService")
                    .executeSupplier(
                        () -> studentClient.getStudentById(id));

        } catch (FeignException.NotFound ex) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Student not found: " + id);

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Student Service temporarily unavailable. "
                    + "Please try again later.");
        }
    }

    public CourseDTO getCourse(Long id) {

        try {
            return registry.circuitBreaker("courseService")
                    .executeSupplier(
                        () -> courseClient.getCourseById(id));

        } catch (FeignException.NotFound ex) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Course not found: " + id);

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Course Service temporarily unavailable. "
                    + "Please try again later.");
        }
    }
}