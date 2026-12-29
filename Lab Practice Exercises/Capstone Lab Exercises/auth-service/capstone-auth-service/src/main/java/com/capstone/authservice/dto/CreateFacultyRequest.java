package com.capstone.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateFacultyRequest(
    @NotBlank(message = "Full name is required")
    @Size(min = 3, max = 100, message = "Full name must be between 3 and 100 characters")
    String fullName,

    @NotBlank(message = "Email address is required")
    @Email(message = "Enter a valid email address")
    @Size(max = 150, message = "Email address is too long")
    String email,

    @Size(max = 20, message = "Mobile number cannot exceed 20 characters")
    @Pattern(regexp = "^$|^[0-9+()\\-\\s]{7,20}$", message = "Enter a valid mobile number")
    String mobileNumber,

    @NotBlank(message = "Department is required")
    @Size(min = 2, max = 80, message = "Department must be between 2 and 80 characters")
    String department,

    @NotBlank(message = "Designation is required")
    @Size(min = 2, max = 80, message = "Designation must be between 2 and 80 characters")
    String designation,

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 40, message = "Username must be between 3 and 40 characters")
    @Pattern(
        regexp = "^[a-zA-Z0-9._-]+$",
        message = "Username can contain only letters, numbers, dots, underscores, and hyphens"
    )
    String username,

    @NotBlank(message = "Temporary password is required")
    @Size(min = 8, max = 128, message = "Temporary password must be at least 8 characters")
    String temporaryPassword
) {
}
