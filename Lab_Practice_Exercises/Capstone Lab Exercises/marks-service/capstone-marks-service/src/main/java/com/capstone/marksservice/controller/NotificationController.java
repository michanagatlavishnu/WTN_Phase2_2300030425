package com.capstone.marksservice.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.capstone.marksservice.model.Notification;
import com.capstone.marksservice.repository.NotificationRepository;

@RestController
@RequestMapping("/marks/notifications")
public class NotificationController {

    private final NotificationRepository repository;

    public NotificationController(
            NotificationRepository repository) {

        this.repository = repository;
    }

    @GetMapping
    public List<Notification> getAllNotifications() {

        return repository.findAllByOrderByCreatedAtDesc();
    }
}