package com.capstone.studentservice.event;

public record StudentRegisteredEvent(
        Long studentId,
        String studentName,
        String department,
        String eventType
) {
	
}