package com.capstone.authservice.controller;

import java.util.List;
import java.util.Map;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.AdmissionRequestDTO;
import com.capstone.authservice.dto.AdmissionSummaryDTO;
import com.capstone.authservice.dto.ChangePasswordRequest;
import com.capstone.authservice.dto.CreateFacultyRequest;
import com.capstone.authservice.dto.FacultyDTO;
import com.capstone.authservice.dto.FacultySelfUpdateRequest;
import com.capstone.authservice.dto.FacultyStatusRequest;
import com.capstone.authservice.dto.LoginRequest;
import com.capstone.authservice.dto.ProvisionStudentAccountRequest;
import com.capstone.authservice.dto.RejectRequest;
import com.capstone.authservice.dto.RegistrationSubmittedResponse;
import com.capstone.authservice.dto.StudentSelfRegisterRequest;
import com.capstone.authservice.dto.UpdateFacultyRequest;
import com.capstone.authservice.security.RegistrationRateLimiter;
import com.capstone.authservice.service.AuthService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService service;
    private final RegistrationRateLimiter rateLimiter;

    public AuthController(AuthService service, RegistrationRateLimiter rateLimiter) {
        this.service = service;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(service.login(request));
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            Authentication authentication) {
        service.changePassword(authentication.getName(), request);
        return ResponseEntity.ok(Map.of(
            "message", "Password changed successfully. Please sign in again with your new password."
        ));
    }

    @PostMapping("/register-student")
    public ResponseEntity<RegistrationSubmittedResponse> registerStudent(
            @Valid @RequestBody StudentSelfRegisterRequest request,
            HttpServletRequest servletRequest) {

        rateLimiter.checkAllowed(resolveClientIp(servletRequest));

        RegistrationSubmittedResponse response = service.registerStudentSelf(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/admission-requests")
    public List<AdmissionRequestDTO> getAdmissionRequests(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return service.getAdmissionRequests(status, search);
    }

    @GetMapping("/admission-requests/summary")
    public AdmissionSummaryDTO getAdmissionSummary() {
        return service.getAdmissionSummary();
    }

    @PostMapping("/admission-requests/{userId}/approve")
    public AdmissionRequestDTO approveRegistration(
            @PathVariable Long userId,
            Authentication authentication,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        return service.approveRegistration(userId, authentication.getName(), authorization);
    }

    @PostMapping("/admission-requests/{userId}/reject")
    public AdmissionRequestDTO rejectRegistration(
            @PathVariable Long userId,
            @Valid @RequestBody(required = false) RejectRequest request,
            Authentication authentication) {
        String reason = request == null ? null : request.reason();
        return service.rejectRegistration(userId, authentication.getName(), reason);
    }

    @PostMapping("/student-accounts")
    public ResponseEntity<AdmissionRequestDTO> provisionStudentAccount(
            @Valid @RequestBody ProvisionStudentAccountRequest request,
            Authentication authentication,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authorization) {
        AdmissionRequestDTO created = service.provisionStudentAccount(
            request, authentication.getName(), authorization
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/student-accounts/student-ids")
    public List<Long> getActiveLinkedStudentIds() {
        return service.getActiveLinkedStudentIds();
    }

    // ==================== Faculty Endpoints ====================

    @GetMapping("/faculty/me")
    public FacultyDTO getMyFacultyProfile(Authentication authentication) {
        return service.getMyFacultyProfile(authentication.getName());
    }

    @PatchMapping("/faculty/me")
    public FacultyDTO updateMyFacultyProfile(
            Authentication authentication,
            @Valid @RequestBody FacultySelfUpdateRequest request) {
        return service.updateMyFacultyProfile(authentication.getName(), request);
    }

    @GetMapping("/faculty")
    public List<FacultyDTO> getAllFaculty(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return service.getAllFaculty(department, status, search);
    }

    @GetMapping("/faculty/{userId}")
    public FacultyDTO getFacultyById(@PathVariable Long userId) {
        return service.getFacultyById(userId);
    }

    @PostMapping("/faculty")
    public ResponseEntity<FacultyDTO> createFaculty(
            @Valid @RequestBody CreateFacultyRequest request,
            Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(service.createFaculty(request, authentication.getName()));
    }

    @PutMapping("/faculty/{userId}")
    public FacultyDTO updateFaculty(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateFacultyRequest request) {
        return service.updateFaculty(userId, request);
    }

    @PatchMapping("/faculty/{userId}/status")
    public FacultyDTO setFacultyStatus(
            @PathVariable Long userId,
            @RequestBody FacultyStatusRequest request,
            Authentication authentication) {
        return service.setFacultyStatus(userId, request.active(), authentication.getName());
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
        String message = first != null ? first.getDefaultMessage() : "Invalid request details.";
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
            "status", HttpStatus.BAD_REQUEST.value(),
            "message", message
        ));
    }

    private String resolveClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
