package com.capstone.studentservice.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudentProfileDTO(
    Long studentId,
    String studentName,
    String email,
    String department,
    String mobileNumber,
    LocalDate dateOfBirth,
    String city,
    String address,
    String aboutMe,
    boolean hasProfilePhoto,
    LocalDateTime profilePhotoUpdatedAt
) {
}
