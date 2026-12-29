package com.capstone.studentservice.service;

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

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.studentservice.dto.StudentProfileDTO;
import com.capstone.studentservice.dto.StudentProfileUpdateDTO;
import com.capstone.studentservice.model.Student;
import com.capstone.studentservice.repository.StudentRepository;
import com.capstone.studentservice.event.StudentRegisteredEvent;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import javax.imageio.ImageIO;
import org.springframework.mock.web.MockMultipartFile;

@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock
    private StudentRepository repository;

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @InjectMocks
    private StudentService service;

    private Student student;

    @BeforeEach
    void setUp() {

        student = new Student();

        student.setStudentId(1L);
        student.setStudentName("Vishnu");
        student.setEmail("vishnu@example.com");
        student.setDepartment("CSE");
    }

    @Test
    void testGetAllStudents() {

        when(repository.findAll())
                .thenReturn(List.of(student));

        List<Student> result = service.getAllStudents();

        assertEquals(1, result.size());
        assertEquals("Vishnu",
                result.get(0).getStudentName());

        verify(repository).findAll();
    }

    @Test
    void testGetStudentById() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        Student result = service.getStudentById(1L);

        assertEquals(1L, result.getStudentId());
        assertEquals("Vishnu", result.getStudentName());
    }

    @Test
    void testStudentNotFound() {

        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.getStudentById(999L));

        assertEquals(HttpStatus.NOT_FOUND,
                exception.getStatusCode());
    }

    @Test
    void testRegisterStudent() {

        when(repository.existsByEmail(student.getEmail()))
                .thenReturn(false);

        when(repository.saveAndFlush(any(Student.class)))
                .thenAnswer(invocation -> {

                    Student saved = invocation.getArgument(0);
                    saved.setStudentId(1L);
                    return saved;
                });

        Student result = service.registerStudent(student);

        assertNotNull(result);
        assertEquals(1L, result.getStudentId());
        assertEquals("Vishnu", result.getStudentName());

        verify(repository).saveAndFlush(any(Student.class));

        verify(eventPublisher)
                .publishEvent(any(StudentRegisteredEvent.class));
    }

    @Test
    void testDuplicateEmail() {

        when(repository.existsByEmail(student.getEmail()))
                .thenReturn(true);

        ResponseStatusException exception =
                assertThrows(
                    ResponseStatusException.class,
                    () -> service.registerStudent(student));

        assertEquals(HttpStatus.CONFLICT,
                exception.getStatusCode());

        verify(repository, never())
                .saveAndFlush(any(Student.class));

        verifyNoInteractions(eventPublisher);
    }

    @Test
    void testUpdateStudent() {

        Student updated = new Student();

        updated.setStudentName("Vishnu Kumar");
        updated.setEmail("vishnu@example.com");
        updated.setDepartment("AIML");

        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        when(repository.existsByEmailAndStudentIdNot(
                updated.getEmail(), 1L))
                .thenReturn(false);

        when(repository.saveAndFlush(any(Student.class)))
                .thenAnswer(invocation ->
                        invocation.getArgument(0));

        Student result = service.updateStudent(1L, updated);

        assertEquals("Vishnu Kumar",
                result.getStudentName());

        assertEquals("AIML", result.getDepartment());
    }

    @Test
    void testDeleteStudent() {

        when(repository.findById(1L))
                .thenReturn(Optional.of(student));

        service.deleteStudent(1L);

        verify(repository).delete(student);
    }

    @Test
    void testUpdateMyProfile_preservesOfficialFields() {
        when(repository.findById(1L)).thenReturn(Optional.of(student));
        when(repository.saveAndFlush(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        StudentProfileDTO dto = service.updateMyProfile(1L, new StudentProfileUpdateDTO(
            "  Vishnu M  ",
            "+91 9876543210",
            LocalDate.of(2002, 5, 10),
            "Hyderabad",
            "Campus Hostel Block B",
            "Final year CSE student."
        ));

        assertEquals("Vishnu M", dto.studentName());
        assertEquals("vishnu@example.com", dto.email());
        assertEquals("CSE", dto.department());
        assertEquals("Hyderabad", dto.city());
        assertEquals("+91 9876543210", dto.mobileNumber());
    }

    @Test
    void testUploadMyPhoto_acceptsValidPngAndRejectsSvg() throws Exception {
        when(repository.findById(1L)).thenReturn(Optional.of(student));
        when(repository.saveAndFlush(any(Student.class))).thenAnswer(inv -> inv.getArgument(0));

        BufferedImage img = new BufferedImage(32, 32, BufferedImage.TYPE_INT_RGB);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(img, "png", out);

        MockMultipartFile validPng = new MockMultipartFile(
            "file", "avatar.png", "image/png", out.toByteArray()
        );
        StudentProfileDTO updated = service.uploadMyPhoto(1L, validPng);
        assertTrue(updated.hasProfilePhoto());
        assertEquals("image/png", student.getProfilePhotoContentType());

        MockMultipartFile fakeSvg = new MockMultipartFile(
            "file", "avatar.png", "image/png", "<svg></svg>".getBytes(StandardCharsets.UTF_8)
        );
        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> service.uploadMyPhoto(1L, fakeSvg)
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void testDeleteMyPhoto_clearsPhotoFields() {
        student.setProfilePhoto(new byte[] {1, 2, 3});
        student.setProfilePhotoContentType("image/png");
        when(repository.findById(1L)).thenReturn(Optional.of(student));

        service.deleteMyPhoto(1L);

        assertNull(student.getProfilePhoto());
        assertNull(student.getProfilePhotoContentType());
        assertNull(student.getProfilePhotoUpdatedAt());
        verify(repository).saveAndFlush(student);
    }
}