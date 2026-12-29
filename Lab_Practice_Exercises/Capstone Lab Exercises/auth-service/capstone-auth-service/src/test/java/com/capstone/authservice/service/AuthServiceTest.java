package com.capstone.authservice.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.AdmissionRequestDTO;
import com.capstone.authservice.dto.ChangePasswordRequest;
import com.capstone.authservice.dto.CreateFacultyRequest;
import com.capstone.authservice.dto.FacultyDTO;
import com.capstone.authservice.dto.FacultySelfUpdateRequest;
import com.capstone.authservice.dto.LoginRequest;
import com.capstone.authservice.dto.RegistrationSubmittedResponse;
import com.capstone.authservice.dto.StudentRecordDTO;
import com.capstone.authservice.dto.StudentSelfRegisterRequest;
import com.capstone.authservice.model.AccountStatus;
import com.capstone.authservice.model.Role;
import com.capstone.authservice.model.User;
import com.capstone.authservice.repository.UserRepository;
import com.capstone.authservice.security.JwtService;
import com.capstone.authservice.security.RegistrationRateLimiter;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository repository;

    @Mock
    private JwtService jwtService;

    @Mock
    private StudentDirectoryClient studentDirectoryClient;

    private PasswordEncoder encoder;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        encoder = new BCryptPasswordEncoder();
        authService = new AuthService(repository, encoder, jwtService, studentDirectoryClient);
    }

    @Test
    void registerStudentSelf_assignsStudentRolePendingAndHashesPassword() {
        when(repository.existsByUsernameIgnoreCase("ananya.s")).thenReturn(false);
        when(repository.existsByEmailIgnoreCase("ananya@university.edu")).thenReturn(false);
        when(repository.saveAndFlush(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(42L);
            return u;
        });

        RegistrationSubmittedResponse response = authService.registerStudentSelf(
            new StudentSelfRegisterRequest(
                "  Ananya Sharma  ",
                " Ananya@University.Edu ",
                "CSE",
                " Ananya.S ",
                "CampusPass123",
                "CampusPass123"
            )
        );

        assertEquals("PENDING", response.status());
        assertEquals("ananya.s", response.username());
        assertEquals(
            "Your registration has been submitted. You can sign in once your account is approved.",
            response.message()
        );

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(repository).saveAndFlush(captor.capture());
        User saved = captor.getValue();
        assertEquals(Role.STUDENT, saved.getRole());
        assertEquals(AccountStatus.PENDING, saved.getAccountStatus());
        assertNull(saved.getStudentId());
        assertEquals("ananya@university.edu", saved.getEmail());
        assertNotEquals("CampusPass123", saved.getPassword());
        assertTrue(encoder.matches("CampusPass123", saved.getPassword()));
    }

    @Test
    void registerStudentSelf_rejectsDuplicateUsername() {
        when(repository.existsByUsernameIgnoreCase("taken")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.registerStudentSelf(new StudentSelfRegisterRequest(
                "Test Student", "test@example.com", "CSE", "taken", "StrongPass1", "StrongPass1"
            ))
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void registerStudentSelf_rejectsDuplicateEmail() {
        when(repository.existsByUsernameIgnoreCase("newuser")).thenReturn(false);
        when(repository.existsByEmailIgnoreCase("exists@example.com")).thenReturn(true);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.registerStudentSelf(new StudentSelfRegisterRequest(
                "Test Student", "exists@example.com", "CSE", "newuser", "StrongPass1", "StrongPass1"
            ))
        );
        assertEquals(HttpStatus.CONFLICT, ex.getStatusCode());
    }

    @Test
    void registerStudentSelf_rejectsPasswordMismatch() {
        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.registerStudentSelf(new StudentSelfRegisterRequest(
                "Test Student", "new@example.com", "CSE", "newuser", "StrongPass1", "Different2"
            ))
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void login_blocksPendingAccountWithForbidden() {
        User pending = new User("pendinguser", encoder.encode("StrongPass1"), Role.STUDENT, null);
        pending.setAccountStatus(AccountStatus.PENDING);
        when(repository.findByUsername("pendinguser")).thenReturn(Optional.of(pending));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.login(new LoginRequest("pendinguser", "StrongPass1"))
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertTrue(ex.getReason().contains("pending"));
    }

    @Test
    void login_blocksRejectedAccountWithReason() {
        User rejected = new User("rejuser", encoder.encode("StrongPass1"), Role.STUDENT, null);
        rejected.setAccountStatus(AccountStatus.REJECTED);
        rejected.setRejectionReason("Incomplete details");
        when(repository.findByUsername("rejuser")).thenReturn(Optional.of(rejected));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.login(new LoginRequest("rejuser", "StrongPass1"))
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertTrue(ex.getReason().contains("Incomplete details"));
    }

    @Test
    void approveRegistration_isIdempotentWhenAlreadyApproved() {
        User approved = new User("student1", encoder.encode("StrongPass1"), Role.STUDENT, 12L);
        approved.setUserId(5L);
        approved.setAccountStatus(AccountStatus.APPROVED);
        approved.setFullName("Student One");
        approved.setEmail("s1@uni.edu");
        approved.setDepartment("CSE");
        when(repository.findById(5L)).thenReturn(Optional.of(approved));

        AdmissionRequestDTO dto = authService.approveRegistration(5L, "admin", "Bearer token");

        assertEquals("APPROVED", dto.status());
        assertEquals(12L, dto.studentId());
        verifyNoInteractions(studentDirectoryClient);
        verify(repository, never()).saveAndFlush(any());
    }

    @Test
    void approveRegistration_createsAndLinksStudentRecord() {
        User pending = new User("newstudent", encoder.encode("StrongPass1"), Role.STUDENT, null);
        pending.setUserId(9L);
        pending.setAccountStatus(AccountStatus.PENDING);
        pending.setFullName("New Student");
        pending.setEmail("new.s@uni.edu");
        pending.setDepartment("IT");

        when(repository.findById(9L)).thenReturn(Optional.of(pending));
        when(studentDirectoryClient.createOrLinkStudent("New Student", "new.s@uni.edu", "IT", "Bearer admin"))
            .thenReturn(new StudentRecordDTO(77L, "New Student", "new.s@uni.edu", "IT"));
        when(repository.saveAndFlush(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        AdmissionRequestDTO dto = authService.approveRegistration(9L, "admin", "Bearer admin");

        assertEquals("APPROVED", dto.status());
        assertEquals(77L, dto.studentId());
        assertEquals("admin", dto.reviewedBy());
    }

    @Test
    void rateLimiter_blocksAfterTenRequests() {
        RegistrationRateLimiter limiter = new RegistrationRateLimiter();
        for (int i = 0; i < 10; i++) {
            assertDoesNotThrow(() -> limiter.checkAllowed("127.0.0.1"));
        }
        ResponseStatusException ex = assertThrows(
            ResponseStatusException.class,
            () -> limiter.checkAllowed("127.0.0.1")
        );
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, ex.getStatusCode());
    }

    @Test
    void changePassword_succeedsWithValidCurrentPassword() {
        User user = new User("student1", encoder.encode("OldPass123"), Role.STUDENT, 1L);
        when(repository.findByUsername("student1")).thenReturn(Optional.of(user));
        when(repository.saveAndFlush(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        authService.changePassword("student1", new ChangePasswordRequest(
            "OldPass123", "NewPass456", "NewPass456"
        ));

        assertTrue(encoder.matches("NewPass456", user.getPassword()));
        assertNotNull(user.getPasswordChangedAt());
    }

    @Test
    void changePassword_rejectsWrongCurrentPasswordWithBadRequest() {
        User user = new User("student1", encoder.encode("OldPass123"), Role.STUDENT, 1L);
        when(repository.findByUsername("student1")).thenReturn(Optional.of(user));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.changePassword("student1", new ChangePasswordRequest(
                "WrongPass1", "NewPass456", "NewPass456"
            ))
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        assertEquals("Current password is incorrect.", ex.getReason());
    }

    @Test
    void changePassword_rejectsReusingCurrentPassword() {
        User user = new User("student1", encoder.encode("SamePass123"), Role.STUDENT, 1L);
        when(repository.findByUsername("student1")).thenReturn(Optional.of(user));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.changePassword("student1", new ChangePasswordRequest(
                "SamePass123", "SamePass123", "SamePass123"
            ))
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
    }

    @Test
    void createFaculty_generatesFacultyIdHashesTempPasswordAndRequiresChange() {
        when(repository.existsByUsernameIgnoreCase("dr.rao")).thenReturn(false);
        when(repository.existsByEmailIgnoreCase("rao@uni.edu")).thenReturn(false);
        when(repository.findByRoleOrderByCreatedAtDesc(Role.FACULTY)).thenReturn(java.util.List.of());
        when(repository.saveAndFlush(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setUserId(21L);
            return u;
        });

        FacultyDTO dto = authService.createFaculty(new CreateFacultyRequest(
            "Dr. Kavita Rao",
            "Rao@Uni.Edu",
            "+91 9876543210",
            "CSE",
            "Professor",
            "Dr.Rao",
            "TempPass123"
        ), "admin");

        assertEquals("FAC-1001", dto.facultyId());
        assertEquals("ACTIVE", dto.status());
        assertTrue(dto.mustChangePassword());
        assertEquals("rao@uni.edu", dto.email());
    }

    @Test
    void login_blocksDeactivatedFacultyAccountWithForbidden() {
        User inactive = new User("dr.rao", encoder.encode("StrongPass1"), Role.FACULTY, null);
        inactive.setAccountStatus(AccountStatus.INACTIVE);
        when(repository.findByUsername("dr.rao")).thenReturn(Optional.of(inactive));

        ResponseStatusException ex = assertThrows(ResponseStatusException.class, () ->
            authService.login(new LoginRequest("dr.rao", "StrongPass1"))
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatusCode());
        assertTrue(ex.getReason().toLowerCase().contains("deactivated"));
    }

    @Test
    void updateMyFacultyProfile_updatesOnlyPermittedFields() {
        User faculty = new User("dr.rao", encoder.encode("StrongPass1"), Role.FACULTY, null);
        faculty.setFacultyId("FAC-1001");
        faculty.setFullName("Dr. Kavita Rao");
        faculty.setEmail("rao@uni.edu");
        faculty.setDepartment("CSE");
        faculty.setDesignation("Professor");
        when(repository.findByUsername("dr.rao")).thenReturn(Optional.of(faculty));
        when(repository.saveAndFlush(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        FacultyDTO dto = authService.updateMyFacultyProfile("dr.rao", new FacultySelfUpdateRequest(
            "Dr. Kavita S. Rao",
            "+91 9000011111"
        ));

        assertEquals("Dr. Kavita S. Rao", dto.fullName());
        assertEquals("+91 9000011111", dto.mobileNumber());
        assertEquals("CSE", dto.department());
        assertEquals("Professor", dto.designation());
        assertEquals("FAC-1001", dto.facultyId());
    }
}
