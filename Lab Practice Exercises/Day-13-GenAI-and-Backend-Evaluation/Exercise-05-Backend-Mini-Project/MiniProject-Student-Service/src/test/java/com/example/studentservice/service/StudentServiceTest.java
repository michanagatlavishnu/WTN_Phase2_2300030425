
package com.example.studentservice.service;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentservice.model.Student;
import com.example.studentservice.repository.StudentRepository;
import com.example.studentservice.client.CourseClient;
import com.example.studentservice.event.StudentEvent;

import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository repository;

    @Mock
    private CourseClient courseClient;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    private StudentService service;
    private Student student;

    @BeforeEach
    void setUp() {
        service = new StudentService(
                repository,
                courseClient,
                CircuitBreakerRegistry.ofDefaults(),
                eventPublisher);

        student = new Student();
        student.setStudentId(1L);
        student.setStudentName("Vishnu");
        student.setEmail("vishnu@example.com");
        student.setDepartment("CSE");
    }

    @Test
    void testAddStudent() {
        when(repository.save(any(Student.class)))
                .thenAnswer(i -> {
                    Student saved = i.getArgument(0);
                    saved.setStudentId(1L);
                    return saved;
                });

        assertEquals(1L,
                service.addStudent(student).getStudentId());

        verify(repository).save(student);
        verify(eventPublisher)
                .publishEvent(any(StudentEvent.class));
    }

    @Test
    void testGetAllStudents() {
        when(repository.findAll())
                .thenReturn(List.of(student));

        assertEquals(1, service.getAllStudents().size());
    }

    @Test
    void testGetStudentById() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        assertEquals("Vishnu",
                service.getStudentById(1L).getStudentName());
    }

    @Test
    void testStudentNotFound() {
        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class,
                () -> service.getStudentById(999L));
    }

    @Test
    void testUpdateStudent() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        when(repository.save(any(Student.class)))
                .thenAnswer(i -> i.getArgument(0));

        Student updated = new Student();
        updated.setStudentName("Vishnu");
        updated.setEmail("vishnu@example.com");
        updated.setDepartment("AIML");

        assertEquals("AIML",
                service.updateStudent(1L, updated)
                        .getDepartment());
    }

    @Test
    void testDeleteStudent() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        service.deleteStudent(1L);

        verify(repository).delete(student);
    }
}
