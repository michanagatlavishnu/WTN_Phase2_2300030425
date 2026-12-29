package com.capstone.authservice.dto;

public record RegistrationSubmittedResponse(
    Long requestId,
    String username,
    String status,
    String message
) {
}
