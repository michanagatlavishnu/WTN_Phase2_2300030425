package com.capstone.marksservice.event;

public record StudentRegisteredEvent(
        Long studentId,
        String studentName,
        String department,
        String eventType
) {
}