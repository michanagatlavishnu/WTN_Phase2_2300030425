package com.capstone.authservice.dto;

import java.time.LocalDateTime;

public record AdmissionRequestDTO(
    Long userId,
    String username,
    String fullName,
    String email,
    String department,
    String status,
    Long studentId,
    LocalDateTime createdAt,
    LocalDateTime reviewedAt,
    String reviewedBy,
    String rejectionReason
) {
}
