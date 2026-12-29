package com.capstone.marksservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.marksservice.model.Marks;
import com.capstone.marksservice.repository.MarksRepository;
import com.capstone.marksservice.dto.StudentDTO;
import com.capstone.marksservice.dto.CourseDTO;
import com.capstone.marksservice.dto.MarksDetailsDTO;

@ExtendWith(MockitoExtension.class)
class MarksServiceTest {

    @Mock
    private MarksRepository repository;

    @Mock
    private ResilientClientService resilientClientService;

    @InjectMocks
    private MarksService service;

    private Marks marks;
    private StudentDTO student;
    private CourseDTO course;

    @BeforeEach
    void setUp() {

        marks = new Marks();

        marks.setMarkId(1L);
        marks.setStudentId(1L);
        marks.setCourseId(1L);
        marks.setMarks(88.0);

        student = new StudentDTO(
                1L,
                "Vishnu",
                "vishnu@example.com",
                "CSE");

        course = new CourseDTO(
                1L,
                "Java Programming",
                "4 Months");
    }

    @Test
    void testGetAllMarks() {

        when(repository.findAll())
                .thenReturn(List.of(marks));

        List<Marks> result = service.getAllMarks();

        assertEquals(1, result.size());
        assertEquals(88.0, result.get(0).getMarks());

        verify(repository).findAll();
    }

    @Test
    void testGetMarksById() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        Marks result = service.getMarksById(1L);

        assertEquals(1L, result.getMarkId());
        assertEquals(88.0, result.getMarks());
    }

    @Test
    void testMarksNotFound() {

        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.getMarksById(999L));

        assertEquals(HttpStatus.NOT_FOUND,
                exception.getStatusCode());
    }

    @Test
    void testAddMarks() {

        when(resilientClientService.getStudent(1L))
                .thenReturn(student);

        when(resilientClientService.getCourse(1L))
                .thenReturn(course);

        when(repository.existsByStudentIdAndCourseId(
                1L, 1L)).thenReturn(false);

        when(repository.saveAndFlush(any(Marks.class)))
                .thenAnswer(invocation -> {

                    Marks saved = invocation.getArgument(0);
                    saved.setMarkId(1L);

                    return saved;
                });

        Marks result = service.addMarks(marks);

        assertNotNull(result);
        assertEquals(1L, result.getMarkId());
        assertEquals(88.0, result.getMarks());

        verify(repository).saveAndFlush(any(Marks.class));
    }

    @Test
    void testDuplicateMarks() {

        when(resilientClientService.getStudent(1L))
                .thenReturn(student);

        when(resilientClientService.getCourse(1L))
                .thenReturn(course);

        when(repository.existsByStudentIdAndCourseId(
                1L, 1L)).thenReturn(true);

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.addMarks(marks));

        assertEquals(HttpStatus.CONFLICT,
                exception.getStatusCode());

        verify(repository, never())
                .saveAndFlush(any(Marks.class));
    }

    @Test
    void testUpdateMarks() {

        Marks updated = new Marks();

        updated.setStudentId(1L);
        updated.setCourseId(1L);
        updated.setMarks(95.0);

        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        when(resilientClientService.getStudent(1L))
                .thenReturn(student);

        when(resilientClientService.getCourse(1L))
                .thenReturn(course);

        when(repository
                .existsByStudentIdAndCourseIdAndMarkIdNot(
                    1L, 1L, 1L))
                .thenReturn(false);

        when(repository.saveAndFlush(any(Marks.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        Marks result = service.updateMarks(1L, updated);

        assertEquals(95.0, result.getMarks());
    }

    @Test
    void testDeleteMarks() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        service.deleteMarks(1L);

        verify(repository).delete(marks);
    }

    @Test
    void testMarksDetailsPass() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        when(resilientClientService.getStudent(1L))
                .thenReturn(student);

        when(resilientClientService.getCourse(1L))
                .thenReturn(course);

        MarksDetailsDTO result =
                service.getMarksDetails(1L);

        assertEquals("Vishnu", result.studentName());
        assertEquals("Java Programming",
                result.courseName());

        assertEquals("PASS", result.result());
    }

    @Test
    void testMarksDetailsFail() {

        marks.setMarks(25.0);

        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        when(resilientClientService.getStudent(1L))
                .thenReturn(student);

        when(resilientClientService.getCourse(1L))
                .thenReturn(course);

        MarksDetailsDTO result =
                service.getMarksDetails(1L);

        assertEquals("FAIL", result.result());
    }

    @Test
    void testStudentServiceUnavailable() {

        when(resilientClientService.getStudent(1L))
                .thenThrow(new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Student Service unavailable"));

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.addMarks(marks));

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
                exception.getStatusCode());

        verify(repository, never())
                .saveAndFlush(any(Marks.class));
    }
}