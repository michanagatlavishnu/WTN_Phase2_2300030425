
package com.example.marksservice.service;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.example.marksservice.model.Marks;
import com.example.marksservice.repository.MarksRepository;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MarksServiceTest {

    @Mock
    private MarksRepository repository;

    @InjectMocks
    private MarksService service;

    private Marks marks;

    @BeforeEach
    void setUp() {
        marks = new Marks();
        marks.setMarksId(1L);
        marks.setStudentId(1L);
        marks.setCourseId(1L);
        marks.setMarksObtained(95.0);
    }

    @Test
    void testAddMarks() {
        when(repository.save(any(Marks.class)))
                .thenAnswer(i -> {
                    Marks saved = i.getArgument(0);
                    saved.setMarksId(1L);
                    return saved;
                });

        assertEquals(1L,
                service.addMarks(marks).getMarksId());

        verify(repository).save(marks);
    }

    @Test
    void testGetAllMarks() {
        when(repository.findAll())
                .thenReturn(List.of(marks));

        assertEquals(1, service.getAllMarks().size());
    }

    @Test
    void testGetMarksById() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        assertEquals(95.0,
                service.getMarksById(1L).getMarksObtained());
    }

    @Test
    void testMarksNotFound() {
        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        assertThrows(ResponseStatusException.class,
                () -> service.getMarksById(999L));
    }

    @Test
    void testGetMarksByStudentId() {
        when(repository.findByStudentId(1L))
                .thenReturn(List.of(marks));

        assertEquals(1,
                service.getMarksByStudentId(1L).size());
    }

    @Test
    void testInvalidMarks() {
        marks.setMarksObtained(120.0);

        assertThrows(ResponseStatusException.class,
                () -> service.addMarks(marks));

        verify(repository, never()).save(any(Marks.class));
    }

    @Test
    void testUpdateMarks() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        when(repository.save(any(Marks.class)))
                .thenAnswer(i -> i.getArgument(0));

        Marks updated = new Marks();
        updated.setStudentId(1L);
        updated.setCourseId(1L);
        updated.setMarksObtained(90.0);

        assertEquals(90.0,
                service.updateMarks(1L, updated)
                        .getMarksObtained());
    }

    @Test
    void testDeleteMarks() {
        when(repository.findById(1L))
                .thenReturn(Optional.of(marks));

        service.deleteMarks(1L);

        verify(repository).delete(marks);
    }
}
