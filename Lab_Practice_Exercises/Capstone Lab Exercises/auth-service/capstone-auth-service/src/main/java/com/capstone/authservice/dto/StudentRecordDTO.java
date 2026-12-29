package com.capstone.authservice.dto;

public record StudentRecordDTO(
    Long studentId,
    String studentName,
    String email,
    String department
) {
}
