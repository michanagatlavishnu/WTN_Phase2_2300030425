package com.capstone.studentservice.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Explicitly allowlisted personal profile fields that a STUDENT may update.
 * Official academic/identity fields (studentId, email, department, role, status)
 * are intentionally excluded to prevent mass assignment.
 */
public record StudentProfileUpdateDTO(
    @NotBlank(message = "Full name is required")
    @Size(min = 3, max = 100, message = "Full name must be between 3 and 100 characters")
    String studentName,

    @Size(max = 20, message = "Mobile number cannot exceed 20 characters")
    @Pattern(
        regexp = "^$|^[0-9+()\\-\\s]{7,20}$",
        message = "Enter a valid mobile number"
    )
    String mobileNumber,

    @Past(message = "Date of birth must be in the past")
    LocalDate dateOfBirth,

    @Size(max = 80, message = "City cannot exceed 80 characters")
    String city,

    @Size(max = 300, message = "Address cannot exceed 300 characters")
    String address,

    @Size(max = 500, message = "About Me cannot exceed 500 characters")
    String aboutMe
) {
}
