package com.capstone.marksservice.model;

import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(
    name = "notifications",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"student_id", "event_type"}
    )
)
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long notificationId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(nullable = false)
    private String studentName;

    private String department;

    @Column(name = "event_type", nullable = false)
    private String eventType;

    private String message;

    private LocalDateTime createdAt;

    public Notification() {
    }

    public Notification(Long studentId,
                        String studentName,
                        String department,
                        String eventType,
                        String message) {

        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.eventType = eventType;
        this.message = message;
        this.createdAt = LocalDateTime.now();
    }

    public Long getNotificationId() {
        return notificationId;
    }

    public Long getStudentId() {
        return studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public String getDepartment() {
        return department;
    }

    public String getEventType() {
        return eventType;
    }

    public String getMessage() {
        return message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}