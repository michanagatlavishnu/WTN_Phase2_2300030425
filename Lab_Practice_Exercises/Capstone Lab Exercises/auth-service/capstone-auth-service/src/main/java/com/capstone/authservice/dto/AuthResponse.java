package com.capstone.authservice.dto;

public record AuthResponse(
    String token,
    String tokenType,
    String username,
    String role,
    Long studentId,
    boolean mustChangePassword
) {
    public AuthResponse(String token, String tokenType, String username, String role, Long studentId) {
        this(token, tokenType, username, role, studentId, false);
    }
}
