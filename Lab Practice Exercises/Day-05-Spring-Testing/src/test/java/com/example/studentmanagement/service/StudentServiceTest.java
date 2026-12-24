package com.example.studentmanagement.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.exception.StudentNotFoundException;
import com.example.studentmanagement.exception.DuplicateStudentException;
import com.example.studentmanagement.exception.InvalidMarksException;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository repository;

    @InjectMocks
    private StudentService service;

    private Student student;

    @BeforeEach
    void setUp() {

        student = new Student(
                1,
                "Vishnu",
                "CSE",
                "vishnu@example.com",
                85.0
        );
    }

    // Test 1: Student creation
    @Test
    void testAddStudent() {

        when(repository.existsById(1))
                .thenReturn(false);

        when(repository.save(student))
                .thenReturn(student);

        Student result = service.addStudent(student);

        assertNotNull(result);
        assertEquals(1, result.getStudentId());
        assertEquals("Vishnu", result.getStudentName());

        verify(repository, times(1)).save(student);
    }

    // Test 2: Retrieve all students
    @Test
    void testGetAllStudents() {

        when(repository.findAll())
                .thenReturn(List.of(student));

        List<Student> result = service.getAllStudents();

        assertEquals(1, result.size());
        assertEquals("Vishnu",
                result.get(0).getStudentName());

        verify(repository, times(1)).findAll();
    }

    // Test 3: Retrieve student by ID
    @Test
    void testGetStudentById() {

        when(repository.findById(1))
                .thenReturn(Optional.of(student));

        Student result = service.getStudentById(1);

        assertNotNull(result);
        assertEquals("Vishnu", result.getStudentName());

        verify(repository, times(1)).findById(1);
    }

    // Test 4: Student not found
    @Test
    void testStudentNotFound() {

        when(repository.findById(99))
                .thenReturn(Optional.empty());

        StudentNotFoundException exception =
                assertThrows(
                    StudentNotFoundException.class,
                    () -> service.getStudentById(99)
                );

        assertEquals(
                "Student not found with ID: 99",
                exception.getMessage()
        );

        verify(repository, times(1)).findById(99);
    }

    // Test 5: Delete student
    @Test
    void testDeleteStudent() {

        when(repository.findById(1))
                .thenReturn(Optional.of(student));

        service.deleteStudent(1);

        verify(repository, times(1)).delete(student);
    }

    // Test 6: Update student
    @Test
    void testUpdateStudent() {

        Student updatedStudent = new Student(
                1,
                "Vishnu",
                "CSE",
                "vishnu@example.com",
                98.0
        );

        when(repository.findById(1))
                .thenReturn(Optional.of(student));

        when(repository.save(student))
                .thenReturn(student);

        Student result =
                service.updateStudent(1, updatedStudent);

        assertEquals(98.0, result.getMarks(), 0.001);

        verify(repository, times(1)).save(student);
    }

    // Test 7: Duplicate student
    @Test
    void testDuplicateStudent() {

        when(repository.existsById(1))
                .thenReturn(true);

        assertThrows(
                DuplicateStudentException.class,
                () -> service.addStudent(student)
        );

        verify(repository, never()).save(any(Student.class));
    }

    // Test 8: Invalid marks
    @Test
    void testInvalidMarks() {

        student.setMarks(150.0);

        when(repository.existsById(1))
                .thenReturn(false);

        assertThrows(
                InvalidMarksException.class,
                () -> service.addStudent(student)
        );

        verify(repository, never()).save(any(Student.class));
    }
}