package com.capstone.studentservice.service;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;

import javax.imageio.ImageIO;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.studentservice.dto.StudentProfileDTO;
import com.capstone.studentservice.dto.StudentProfileUpdateDTO;
import com.capstone.studentservice.event.StudentRegisteredEvent;
import com.capstone.studentservice.model.Student;
import com.capstone.studentservice.repository.StudentRepository;

@Service
public class StudentService {

    public static final long MAX_PHOTO_BYTES = 2L * 1024L * 1024L; // 2 MB
    private static final int MIN_IMAGE_DIM = 16;
    private static final int MAX_IMAGE_DIM = 4096;

    private final StudentRepository repository;
    private final ApplicationEventPublisher eventPublisher;

    public StudentService(
            StudentRepository repository,
            ApplicationEventPublisher eventPublisher) {

        this.repository = repository;
        this.eventPublisher = eventPublisher;
    }

    public record PhotoPayload(byte[] bytes, String contentType) {}

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    public Student getStudentByEmail(String email) {
        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
        }
        return repository.findByEmailIgnoreCase(email.trim())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    @Transactional(readOnly = true)
    public StudentProfileDTO getMyProfile(Long studentId) {
        return toProfileDto(getStudentById(studentId));
    }

    @Transactional
    public StudentProfileDTO updateMyProfile(Long studentId, StudentProfileUpdateDTO dto) {
        Student existing = getStudentById(studentId);

        String trimmedName = dto.studentName().trim();
        if (trimmedName.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be at least 3 characters.");
        }

        // Only explicitly permitted personal fields are updated
        existing.setStudentName(trimmedName);
        existing.setMobileNumber(normalizeOptional(dto.mobileNumber()));
        existing.setDateOfBirth(dto.dateOfBirth());
        existing.setCity(normalizeOptional(dto.city()));
        existing.setAddress(normalizeOptional(dto.address()));
        existing.setAboutMe(normalizeOptional(dto.aboutMe()));

        return toProfileDto(saveStudent(existing));
    }

    @Transactional
    public StudentProfileDTO uploadMyPhoto(Long studentId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select an image file.");
        }
        if (file.getSize() > MAX_PHOTO_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile photo must be 2 MB or smaller.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to read uploaded file.");
        }

        if (bytes.length > MAX_PHOTO_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Profile photo must be 2 MB or smaller.");
        }

        String detectedType = detectAndValidateImage(bytes);

        Student existing = getStudentById(studentId);
        existing.setProfilePhoto(bytes);
        existing.setProfilePhotoContentType(detectedType);
        existing.setProfilePhotoUpdatedAt(LocalDateTime.now());

        return toProfileDto(saveStudent(existing));
    }

    @Transactional(readOnly = true)
    public PhotoPayload getMyPhoto(Long studentId) {
        Student student = getStudentById(studentId);
        if (student.getProfilePhoto() == null || student.getProfilePhoto().length == 0
                || student.getProfilePhotoContentType() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No profile photo uploaded.");
        }
        return new PhotoPayload(student.getProfilePhoto(), student.getProfilePhotoContentType());
    }

    @Transactional
    public void deleteMyPhoto(Long studentId) {
        Student student = getStudentById(studentId);
        student.setProfilePhoto(null);
        student.setProfilePhotoContentType(null);
        student.setProfilePhotoUpdatedAt(null);
        repository.saveAndFlush(student);
    }

    @Transactional
    public Student registerStudent(Student student) {
        student.setStudentId(null);
        student.setStudentName(student.getStudentName().trim());
        student.setEmail(student.getEmail().trim().toLowerCase());
        student.setDepartment(student.getDepartment().trim());

        if (repository.existsByEmail(student.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student email already exists");
        }

        try {
            Student savedStudent = repository.saveAndFlush(student);

            StudentRegisteredEvent event = new StudentRegisteredEvent(
                savedStudent.getStudentId(),
                savedStudent.getStudentName(),
                savedStudent.getDepartment(),
                "STUDENT_REGISTERED"
            );

            eventPublisher.publishEvent(event);
            return savedStudent;

        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student email already exists");
        }
    }

    @Transactional
    public Student updateStudent(Long id, Student student) {
        Student existing = getStudentById(id);
        String normalizedEmail = student.getEmail().trim().toLowerCase();

        if (repository.existsByEmailAndStudentIdNot(normalizedEmail, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        existing.setStudentName(student.getStudentName().trim());
        existing.setEmail(normalizedEmail);
        existing.setDepartment(student.getDepartment().trim());

        return saveStudent(existing);
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        repository.delete(student);
    }

    private Student saveStudent(Student student) {
        try {
            return repository.saveAndFlush(student);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Student data conflicts with existing records",
                ex
            );
        }
    }

    private String normalizeOptional(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private StudentProfileDTO toProfileDto(Student s) {
        return new StudentProfileDTO(
            s.getStudentId(),
            s.getStudentName(),
            s.getEmail(),
            s.getDepartment(),
            s.getMobileNumber(),
            s.getDateOfBirth(),
            s.getCity(),
            s.getAddress(),
            s.getAboutMe(),
            s.getProfilePhotoUpdatedAt() != null,
            s.getProfilePhotoUpdatedAt()
        );
    }

    /**
     * Validates real image magic bytes (JPEG, PNG, WebP) and decodes JPEG/PNG dimensions
     * via ImageIO to reject spoofed extensions, SVGs, HTML, or oversized pixel bombs.
     */
    private String detectAndValidateImage(byte[] bytes) {
        if (bytes.length < 16) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image file.");
        }

        // JPEG: FF D8 FF
        if ((bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            validateDecodedImage(bytes);
            return "image/jpeg";
        }

        // PNG: 89 50 4E 47 0D 0A 1A 0A
        if ((bytes[0] & 0xFF) == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            validateDecodedImage(bytes);
            return "image/png";
        }

        // WebP: "RIFF" <4 bytes size> "WEBP"
        String riff = new String(bytes, 0, 4, StandardCharsets.US_ASCII);
        String webp = new String(bytes, 8, 4, StandardCharsets.US_ASCII);
        if ("RIFF".equals(riff) && "WEBP".equals(webp) && bytes.length >= 20) {
            String chunk = new String(bytes, 12, 4, StandardCharsets.US_ASCII);
            if ("VP8 ".equals(chunk) || "VP8L".equals(chunk) || "VP8X".equals(chunk)) {
                return "image/webp";
            }
        }

        throw new ResponseStatusException(
            HttpStatus.BAD_REQUEST,
            "Only valid JPEG, PNG, and WebP images are supported."
        );
    }

    private void validateDecodedImage(byte[] bytes) {
        try {
            BufferedImage image = ImageIO.read(new ByteArrayInputStream(bytes));
            if (image == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Corrupted or invalid image file.");
            }
            int w = image.getWidth();
            int h = image.getHeight();
            if (w < MIN_IMAGE_DIM || h < MIN_IMAGE_DIM || w > MAX_IMAGE_DIM || h > MAX_IMAGE_DIM) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Image dimensions must be between 16x16 and 4096x4096 pixels."
                );
            }
        } catch (IOException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to process image file.");
        }
    }
}
