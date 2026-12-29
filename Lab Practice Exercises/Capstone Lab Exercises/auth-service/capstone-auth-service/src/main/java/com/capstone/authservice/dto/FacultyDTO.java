package com.capstone.authservice.dto;

import java.time.LocalDateTime;

public record FacultyDTO(
    Long userId,
    String facultyId,
    String username,
    String fullName,
    String email,
    String mobileNumber,
    String department,
    String designation,
    String status,
    boolean mustChangePassword,
    LocalDateTime createdAt
) {
}
