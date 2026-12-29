package com.capstone.marksservice.dto;

public record StudentDTO(
    Long studentId,
    String studentName,
    String email,
    String department
) {
}