package com.capstone.authservice.dto;

import jakarta.validation.constraints.Size;

public record RejectRequest(
    @Size(max = 500, message = "Rejection reason cannot exceed 500 characters")
    String reason
) {
}
