package com.capstone.marksservice.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import tools.jackson.databind.ObjectMapper;

import com.capstone.marksservice.event.StudentRegisteredEvent;
import com.capstone.marksservice.model.Notification;
import com.capstone.marksservice.repository.NotificationRepository;

@Component
public class StudentEventConsumer {

    private static final Logger logger =
            LoggerFactory.getLogger(StudentEventConsumer.class);

    private final NotificationRepository repository;
    private final ObjectMapper objectMapper;

    public StudentEventConsumer(
            NotificationRepository repository,
            ObjectMapper objectMapper) {

        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(
        topics = "${app.kafka.student-topic}",
        groupId = "${spring.kafka.consumer.group-id}"
    )
    public void consumeStudentEvent(String message) {

        StudentRegisteredEvent event =
                objectMapper.readValue(
                    message, StudentRegisteredEvent.class);

        if (!"STUDENT_REGISTERED".equals(event.eventType())) {
            return;
        }

        if (repository.existsByStudentIdAndEventType(
                event.studentId(), event.eventType())) {

            logger.info("Duplicate event ignored for student: {}",
                    event.studentId());

            return;
        }

        Notification notification = new Notification(
                event.studentId(),
                event.studentName(),
                event.department(),
                event.eventType(),
                "New student registered: " + event.studentName()
        );

        repository.saveAndFlush(notification);

        logger.info("Student registration event received: {}",
                event.studentId());

        logger.info("Notification saved successfully for: {}",
                event.studentName());
    }
}