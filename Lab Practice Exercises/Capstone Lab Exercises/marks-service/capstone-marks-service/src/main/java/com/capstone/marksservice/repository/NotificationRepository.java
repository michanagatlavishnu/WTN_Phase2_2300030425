package com.capstone.marksservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.capstone.marksservice.model.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    boolean existsByStudentIdAndEventType(
            Long studentId, String eventType);

    List<Notification> findAllByOrderByCreatedAtDesc();
}