package com.capstone.studentservice.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;

import com.capstone.studentservice.dto.StudentProfileDTO;
import com.capstone.studentservice.dto.StudentProfileUpdateDTO;
import com.capstone.studentservice.model.Student;
import com.capstone.studentservice.service.StudentService;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Student> getAllStudents() {
        return service.getAllStudents();
    }

    @GetMapping("/me")
    public StudentProfileDTO getMyProfile(Authentication authentication) {
        return service.getMyProfile(extractStudentId(authentication));
    }

    @PatchMapping("/me")
    public StudentProfileDTO updateMyProfile(
            Authentication authentication,
            @Valid @RequestBody StudentProfileUpdateDTO dto) {
        return service.updateMyProfile(extractStudentId(authentication), dto);
    }

    @PostMapping(value = "/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public StudentProfileDTO uploadMyPhoto(
            Authentication authentication,
            @RequestParam("file") MultipartFile file) {
        return service.uploadMyPhoto(extractStudentId(authentication), file);
    }

    @GetMapping("/me/photo")
    public ResponseEntity<byte[]> getMyPhoto(Authentication authentication) {
        StudentService.PhotoPayload payload = service.getMyPhoto(extractStudentId(authentication));
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(payload.contentType()))
            .cacheControl(CacheControl.noCache().mustRevalidate())
            .header("X-Content-Type-Options", "nosniff")
            .body(payload.bytes());
    }

    @DeleteMapping("/me/photo")
    public ResponseEntity<Void> deleteMyPhoto(Authentication authentication) {
        service.deleteMyPhoto(extractStudentId(authentication));
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/by-email")
    public Student getStudentByEmail(@RequestParam String email) {
        return service.getStudentByEmail(email);
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> getStudentPhotoById(@PathVariable Long id) {
        StudentService.PhotoPayload payload = service.getMyPhoto(id);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType(payload.contentType()))
            .cacheControl(CacheControl.noCache().mustRevalidate())
            .header("X-Content-Type-Options", "nosniff")
            .body(payload.bytes());
    }

    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {
        return service.getStudentById(id);
    }

    @PostMapping
    public ResponseEntity<Student> registerStudent(@Valid @RequestBody Student student) {
        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(service.registerStudent(student));
    }

    @PutMapping("/{id}")
    public Student updateStudent(@PathVariable Long id, @Valid @RequestBody Student student) {
        return service.updateStudent(id, student);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteStudent(@PathVariable Long id) {
        service.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode()).body(Map.of(
            "status", ex.getStatusCode().value(),
            "message", ex.getReason() == null ? "Request failed" : ex.getReason()
        ));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        FieldError first = ex.getBindingResult().getFieldErrors().stream().findFirst().orElse(null);
        String message = first != null ? first.getDefaultMessage() : "Invalid profile details.";
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
            "status", HttpStatus.BAD_REQUEST.value(),
            "message", message
        ));
    }

    private Long extractStudentId(Authentication authentication) {
        if (!(authentication instanceof JwtAuthenticationToken jwt)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Student authentication required.");
        }
        Object claim = jwt.getToken().getClaims().get("studentId");
        if (claim == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No student profile is linked to this account.");
        }
        try {
            return Long.valueOf(claim.toString());
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid student identifier.");
        }
    }
}
