package com.capstone.marksservice.dto;

public record MarksDetailsDTO(
    Long markId,
    Long studentId,
    String studentName,
    Long courseId,
    String courseName,
    Double marks,
    String result
) {
}