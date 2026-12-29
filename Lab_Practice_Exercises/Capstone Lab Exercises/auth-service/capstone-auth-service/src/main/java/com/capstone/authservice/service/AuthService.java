package com.capstone.authservice.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.AdmissionRequestDTO;
import com.capstone.authservice.dto.AdmissionSummaryDTO;
import com.capstone.authservice.dto.AuthResponse;
import com.capstone.authservice.dto.ChangePasswordRequest;
import com.capstone.authservice.dto.CreateFacultyRequest;
import com.capstone.authservice.dto.FacultyDTO;
import com.capstone.authservice.dto.FacultySelfUpdateRequest;
import com.capstone.authservice.dto.LoginRequest;
import com.capstone.authservice.dto.ProvisionStudentAccountRequest;
import com.capstone.authservice.dto.RegistrationSubmittedResponse;
import com.capstone.authservice.dto.StudentRecordDTO;
import com.capstone.authservice.dto.StudentSelfRegisterRequest;
import com.capstone.authservice.dto.UpdateFacultyRequest;
import com.capstone.authservice.model.AccountStatus;
import com.capstone.authservice.model.Role;
import com.capstone.authservice.model.User;
import com.capstone.authservice.repository.UserRepository;
import com.capstone.authservice.security.JwtService;

@Service
public class AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final StudentDirectoryClient studentDirectoryClient;

    public AuthService(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            StudentDirectoryClient studentDirectoryClient) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.studentDirectoryClient = studentDirectoryClient;
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedUsername = request.username().trim();

        User user = repository.findByUsername(normalizedUsername)
            .or(() -> repository.findByUsernameIgnoreCase(normalizedUsername))
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid username or password"
            ));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid username or password"
            );
        }

        AccountStatus status = user.getEffectiveStatus();
        if (status == AccountStatus.PENDING) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your registration is pending administrator approval."
            );
        }
        if (status == AccountStatus.REJECTED) {
            String reason = user.getRejectionReason();
            String message = (reason != null && !reason.isBlank())
                ? "Your registration was not approved: " + reason
                : "Your registration request was not approved by an administrator.";
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, message);
        }

        if (status == AccountStatus.INACTIVE) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your account has been deactivated. Please contact an administrator."
            );
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(
            token,
            "Bearer",
            user.getUsername(),
            user.getRole().name(),
            user.getStudentId(),
            Boolean.TRUE.equals(user.getMustChangePassword())
        );
    }

    @Transactional
    public RegistrationSubmittedResponse registerStudentSelf(StudentSelfRegisterRequest request) {
        String fullName = request.fullName().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String department = request.department().trim();
        String username = request.username().trim().toLowerCase(Locale.ROOT);

        if (fullName.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be at least 3 characters.");
        }
        validatePasswordPair(request.password(), request.confirmPassword());

        if (repository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This username is already taken.");
        }
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email address already exists.");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.password()));
        // Strictly enforce STUDENT role and PENDING status on the server
        user.setRole(Role.STUDENT);
        user.setAccountStatus(AccountStatus.PENDING);
        user.setStudentId(null);
        user.setFullName(fullName);
        user.setEmail(email);
        user.setDepartment(department);
        user.setCreatedAt(LocalDateTime.now());

        try {
            User saved = repository.saveAndFlush(user);
            return new RegistrationSubmittedResponse(
                saved.getUserId(),
                saved.getUsername(),
                saved.getEffectiveStatus().name(),
                "Your registration has been submitted. You can sign in once your account is approved."
            );
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "An account with this username or email already exists."
            );
        }
    }

    public List<AdmissionRequestDTO> getAdmissionRequests(String statusParam, String searchParam) {
        List<User> users;
        if (statusParam != null && !statusParam.isBlank() && !"ALL".equalsIgnoreCase(statusParam)) {
            AccountStatus status;
            try {
                status = AccountStatus.valueOf(statusParam.trim().toUpperCase(Locale.ROOT));
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status filter.");
            }
            users = repository.findByRoleAndAccountStatusOrderByCreatedAtDesc(Role.STUDENT, status);
        } else {
            users = repository.findByRoleAndAccountStatusIsNotNullOrderByCreatedAtDesc(Role.STUDENT);
        }

        String search = searchParam == null ? "" : searchParam.trim().toLowerCase(Locale.ROOT);

        return users.stream()
            .filter(u -> u.getEmail() != null) // self-registered / profiled student accounts
            .filter(u -> {
                if (search.isEmpty()) return true;
                return matches(u.getUsername(), search)
                    || matches(u.getFullName(), search)
                    || matches(u.getEmail(), search)
                    || matches(u.getDepartment(), search);
            })
            .map(this::toDto)
            .toList();
    }

    public AdmissionSummaryDTO getAdmissionSummary() {
        List<User> all = repository.findByRoleAndAccountStatusIsNotNullOrderByCreatedAtDesc(Role.STUDENT)
            .stream()
            .filter(u -> u.getEmail() != null)
            .toList();

        long pending = all.stream().filter(u -> u.getEffectiveStatus() == AccountStatus.PENDING).count();
        long approved = all.stream().filter(u -> u.getEffectiveStatus() == AccountStatus.APPROVED).count();
        long rejected = all.stream().filter(u -> u.getEffectiveStatus() == AccountStatus.REJECTED).count();

        return new AdmissionSummaryDTO(pending, approved, rejected, all.size());
    }

    @Transactional
    public AdmissionRequestDTO approveRegistration(
            Long userId,
            String adminUsername,
            String adminBearerToken) {

        User user = repository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration request not found."));

        if (user.getRole() != Role.STUDENT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only student registration requests can be approved.");
        }

        AccountStatus current = user.getEffectiveStatus();

        // Idempotent guard: already approved and linked
        if (current == AccountStatus.APPROVED && user.getStudentId() != null) {
            return toDto(user);
        }

        if (current == AccountStatus.REJECTED) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Rejected registration requests cannot be approved directly."
            );
        }

        if (user.getFullName() == null || user.getEmail() == null || user.getDepartment() == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Registration request is missing required student details."
            );
        }

        // Create or recover existing student record via Student Service using Admin's JWT
        StudentRecordDTO studentRecord = studentDirectoryClient.createOrLinkStudent(
            user.getFullName(),
            user.getEmail(),
            user.getDepartment(),
            adminBearerToken
        );

        user.setStudentId(studentRecord.studentId());
        user.setAccountStatus(AccountStatus.APPROVED);
        user.setReviewedAt(LocalDateTime.now());
        user.setReviewedBy(adminUsername);
        user.setRejectionReason(null);

        User saved = repository.saveAndFlush(user);
        return toDto(saved);
    }

    @Transactional
    public AdmissionRequestDTO rejectRegistration(Long userId, String adminUsername, String reason) {
        User user = repository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration request not found."));

        if (user.getRole() != Role.STUDENT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only student registration requests can be rejected.");
        }

        if (user.getEffectiveStatus() == AccountStatus.APPROVED && user.getStudentId() != null) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "An approved student account cannot be rejected."
            );
        }

        user.setAccountStatus(AccountStatus.REJECTED);
        user.setReviewedAt(LocalDateTime.now());
        user.setReviewedBy(adminUsername);
        user.setRejectionReason(reason == null ? null : reason.trim());

        User saved = repository.saveAndFlush(user);
        return toDto(saved);
    }

    @Transactional
    public AdmissionRequestDTO provisionStudentAccount(
            ProvisionStudentAccountRequest request,
            String adminUsername,
            String adminBearerToken) {

        String username = request.username().trim().toLowerCase(Locale.ROOT);
        validatePasswordPair(request.password(), request.confirmPassword());

        if (repository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This username is already taken.");
        }
        if (repository.existsByStudentId(request.studentId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This student already has a linked login account.");
        }

        StudentRecordDTO student = studentDirectoryClient.getStudentById(request.studentId(), adminBearerToken);

        String normalizedEmail = student.email().trim().toLowerCase(Locale.ROOT);
        if (repository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this student email already exists.");
        }

        User user = new User();
        user.setUsername(username);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT);
        user.setAccountStatus(AccountStatus.APPROVED);
        user.setStudentId(student.studentId());
        user.setFullName(student.studentName());
        user.setEmail(normalizedEmail);
        user.setDepartment(student.department());
        user.setCreatedAt(LocalDateTime.now());
        user.setReviewedAt(LocalDateTime.now());
        user.setReviewedBy(adminUsername);

        try {
            User saved = repository.saveAndFlush(user);
            return toDto(saved);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "An account with this username, email, or student ID already exists."
            );
        }
    }

    public List<Long> getActiveLinkedStudentIds() {
        return repository.findActiveLinkedStudentIds();
    }

    @Transactional
    public void changePassword(String authenticatedUsername, ChangePasswordRequest request) {
        User user = repository.findByUsername(authenticatedUsername)
            .or(() -> repository.findByUsernameIgnoreCase(authenticatedUsername))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Account not found."));

        // Use 400 (not 401) so the frontend displays the error instead of forcing an immediate logout
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        validatePasswordPair(request.newPassword(), request.confirmNewPassword());

        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "New password must be different from your current password."
            );
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setPasswordChangedAt(LocalDateTime.now());
        user.setMustChangePassword(false);
        repository.saveAndFlush(user);
    }

    // ==================== Faculty Management (ADMIN) ====================

    public List<FacultyDTO> getAllFaculty(String departmentParam, String statusParam, String searchParam) {
        String dept = departmentParam == null ? "" : departmentParam.trim();
        String status = statusParam == null ? "" : statusParam.trim().toUpperCase(Locale.ROOT);
        String search = searchParam == null ? "" : searchParam.trim().toLowerCase(Locale.ROOT);

        return repository.findByRoleOrderByCreatedAtDesc(Role.FACULTY).stream()
            .filter(u -> dept.isEmpty() || "ALL".equalsIgnoreCase(dept)
                || (u.getDepartment() != null && u.getDepartment().equalsIgnoreCase(dept)))
            .filter(u -> {
                if (status.isEmpty() || "ALL".equals(status)) return true;
                boolean isActive = u.getEffectiveStatus() != AccountStatus.INACTIVE;
                if ("ACTIVE".equals(status) || "APPROVED".equals(status)) return isActive;
                if ("INACTIVE".equals(status)) return !isActive;
                return u.getEffectiveStatus().name().equals(status);
            })
            .filter(u -> {
                if (search.isEmpty()) return true;
                return matches(u.getFacultyId(), search)
                    || matches(u.getUsername(), search)
                    || matches(u.getFullName(), search)
                    || matches(u.getEmail(), search)
                    || matches(u.getDepartment(), search)
                    || matches(u.getDesignation(), search);
            })
            .map(this::toFacultyDto)
            .toList();
    }

    public FacultyDTO getFacultyById(Long userId) {
        User user = findFacultyOrThrow(userId);
        return toFacultyDto(user);
    }

    @Transactional
    public FacultyDTO createFaculty(CreateFacultyRequest request, String adminUsername) {
        String fullName = request.fullName().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String department = request.department().trim();
        String designation = request.designation().trim();
        String username = request.username().trim().toLowerCase(Locale.ROOT);

        if (fullName.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be at least 3 characters.");
        }
        validateSinglePassword(request.temporaryPassword());

        if (repository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This username is already taken.");
        }
        if (repository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email address already exists.");
        }

        User faculty = new User();
        faculty.setFacultyId(generateNextFacultyId());
        faculty.setUsername(username);
        faculty.setPassword(passwordEncoder.encode(request.temporaryPassword()));
        faculty.setRole(Role.FACULTY);
        faculty.setAccountStatus(AccountStatus.APPROVED);
        faculty.setFullName(fullName);
        faculty.setEmail(email);
        faculty.setMobileNumber(normalizeOptional(request.mobileNumber()));
        faculty.setDepartment(department);
        faculty.setDesignation(designation);
        faculty.setMustChangePassword(true);
        faculty.setCreatedAt(LocalDateTime.now());
        faculty.setReviewedAt(LocalDateTime.now());
        faculty.setReviewedBy(adminUsername);

        try {
            return toFacultyDto(repository.saveAndFlush(faculty));
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "A faculty account with this username, email, or ID already exists."
            );
        }
    }

    @Transactional
    public FacultyDTO updateFaculty(Long userId, UpdateFacultyRequest request) {
        User faculty = findFacultyOrThrow(userId);
        String fullName = request.fullName().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        if (fullName.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be at least 3 characters.");
        }
        if (repository.existsByEmailIgnoreCaseAndUserIdNot(email, userId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email address already exists.");
        }

        faculty.setFullName(fullName);
        faculty.setEmail(email);
        faculty.setMobileNumber(normalizeOptional(request.mobileNumber()));
        faculty.setDepartment(request.department().trim());
        faculty.setDesignation(request.designation().trim());

        try {
            return toFacultyDto(repository.saveAndFlush(faculty));
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Faculty details conflict with an existing account.");
        }
    }

    @Transactional
    public FacultyDTO setFacultyStatus(Long userId, boolean active, String adminUsername) {
        User faculty = findFacultyOrThrow(userId);
        faculty.setAccountStatus(active ? AccountStatus.APPROVED : AccountStatus.INACTIVE);
        faculty.setReviewedAt(LocalDateTime.now());
        faculty.setReviewedBy(adminUsername);
        return toFacultyDto(repository.saveAndFlush(faculty));
    }

    // ==================== Faculty Self Profile (FACULTY) ====================

    public FacultyDTO getMyFacultyProfile(String username) {
        User user = repository.findByUsername(username)
            .or(() -> repository.findByUsernameIgnoreCase(username))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Faculty account not found."));
        if (user.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Faculty account required.");
        }
        return toFacultyDto(user);
    }

    @Transactional
    public FacultyDTO updateMyFacultyProfile(String username, FacultySelfUpdateRequest request) {
        User user = repository.findByUsername(username)
            .or(() -> repository.findByUsernameIgnoreCase(username))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Faculty account not found."));
        if (user.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Faculty account required.");
        }
        String trimmedName = request.fullName().trim();
        if (trimmedName.length() < 3) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name must be at least 3 characters.");
        }
        user.setFullName(trimmedName);
        user.setMobileNumber(normalizeOptional(request.mobileNumber()));
        return toFacultyDto(repository.saveAndFlush(user));
    }

    private User findFacultyOrThrow(Long userId) {
        User user = repository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Faculty account not found."));
        if (user.getRole() != Role.FACULTY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Specified account is not a faculty member.");
        }
        return user;
    }

    private String generateNextFacultyId() {
        int maxNum = 1000;
        for (User u : repository.findByRoleOrderByCreatedAtDesc(Role.FACULTY)) {
            String fid = u.getFacultyId();
            if (fid != null && fid.startsWith("FAC-")) {
                try {
                    int n = Integer.parseInt(fid.substring(4));
                    if (n > maxNum) maxNum = n;
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return "FAC-" + (maxNum + 1);
    }

    private void validateSinglePassword(String password) {
        boolean hasLetter = password.chars().anyMatch(Character::isLetter);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        if (password.length() < 8 || !hasLetter || !hasDigit) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password must be at least 8 characters and include both letters and numbers."
            );
        }
    }

    private String normalizeOptional(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private FacultyDTO toFacultyDto(User u) {
        AccountStatus effective = u.getEffectiveStatus();
        String statusLabel = effective == AccountStatus.INACTIVE ? "INACTIVE" : "ACTIVE";
        return new FacultyDTO(
            u.getUserId(),
            u.getFacultyId(),
            u.getUsername(),
            u.getFullName(),
            u.getEmail(),
            u.getMobileNumber(),
            u.getDepartment(),
            u.getDesignation(),
            statusLabel,
            Boolean.TRUE.equals(u.getMustChangePassword()),
            u.getCreatedAt()
        );
    }

    private void validatePasswordPair(String password, String confirmPassword) {
        if (!password.equals(confirmPassword)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Passwords do not match.");
        }
        boolean hasLetter = password.chars().anyMatch(Character::isLetter);
        boolean hasDigit = password.chars().anyMatch(Character::isDigit);
        if (password.length() < 8 || !hasLetter || !hasDigit) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Password must be at least 8 characters and include both letters and numbers."
            );
        }
    }

    private boolean matches(String value, String search) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(search);
    }

    private AdmissionRequestDTO toDto(User u) {
        return new AdmissionRequestDTO(
            u.getUserId(),
            u.getUsername(),
            u.getFullName(),
            u.getEmail(),
            u.getDepartment(),
            u.getEffectiveStatus().name(),
            u.getStudentId(),
            u.getCreatedAt(),
            u.getReviewedAt(),
            u.getReviewedBy(),
            u.getRejectionReason()
        );
    }
}
