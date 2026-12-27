package com.capstone.authservice.dto;

public record AuthResponse(

    String token,
    String tokenType,
    String username,
    String role,
    Long studentId

) {
}