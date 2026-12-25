
package com.example.courseservice.service;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.example.courseservice.model.Course;
import com.example.courseservice.repository.CourseRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CourseServiceTest {

    @Mock
    private CourseRepository repository;

    @InjectMocks
    private CourseService service;

    private Course course;

    @BeforeEach
    void setUp() {
        course = new Course();
        course.setCourseId(1L);
        course.setCourseName("Java Programming");
        course.setCredits(4);
        course.setDepartment("CSE");
    }

    @Test
    void testAddCourse() {
        when(repository.save(any(Course.class)))
                .thenAnswer(i -> {
                    Course saved = i.getArgument(0);
                    saved.setCourseId(1L);
                    return saved;
                });

        assertEquals(1L,
                service.addCourse(course).getCourseId());

        verify(repository).save(course);
    }

    @Test
    void testGetAllCourses() {
        when(repository.findAll())
                .thenReturn(List.of(course));

        assertEquals(1, service.getAllCourses().size());
    }

    @Test
    void testGetCourseById() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(course));

        assertEquals("Java Programming",
                service.getCourseById(1L).getCourseName());
    }

    @Test
    void testCourseNotFound() {
        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class,
                () -> service.getCourseById(999L));
    }

    @Test
    void testUpdateCourse() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(course));

        when(repository.save(any(Course.class)))
                .thenAnswer(i -> i.getArgument(0));

        Course updated = new Course();
        updated.setCourseName("Advanced Java");
        updated.setCredits(5);
        updated.setDepartment("CSE");

        assertEquals("Advanced Java",
                service.updateCourse(1L, updated)
                        .getCourseName());
    }

    @Test
    void testDeleteCourse() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(course));

        service.deleteCourse(1L);

        verify(repository).delete(course);
    }
}
