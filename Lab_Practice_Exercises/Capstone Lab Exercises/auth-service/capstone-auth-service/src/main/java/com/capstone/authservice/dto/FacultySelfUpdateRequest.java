package com.capstone.authservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Permitted personal fields that a FACULTY member may update themselves.
 * facultyId, username, email, role, department, designation, and status remain read-only.
 */
public record FacultySelfUpdateRequest(
    @NotBlank(message = "Full name is required")
    @Size(min = 3, max = 100, message = "Full name must be between 3 and 100 characters")
    String fullName,

    @Size(max = 20, message = "Mobile number cannot exceed 20 characters")
    @Pattern(regexp = "^$|^[0-9+()\\-\\s]{7,20}$", message = "Enter a valid mobile number")
    String mobileNumber
) {
}
