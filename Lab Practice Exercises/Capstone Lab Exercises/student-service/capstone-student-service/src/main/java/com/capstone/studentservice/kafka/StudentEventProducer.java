package com.capstone.studentservice.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.capstone.studentservice.event.StudentRegisteredEvent;

import tools.jackson.databind.ObjectMapper;

@Component
public class StudentEventProducer {

    private static final Logger logger =
            LoggerFactory.getLogger(StudentEventProducer.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.kafka.student-topic}")
    private String topic;

    public StudentEventProducer(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper) {

        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    @TransactionalEventListener(
        phase = TransactionPhase.AFTER_COMMIT
    )
    public void publishStudentRegistered(
            StudentRegisteredEvent event) {

        try {

            String message =
                    objectMapper.writeValueAsString(event);

            kafkaTemplate.send(
                    topic,
                    String.valueOf(event.studentId()),
                    message
            ).whenComplete((result, exception) -> {

                if (exception == null) {

                    logger.info(
                        "Student registration event published: {}",
                        event.studentId()
                    );

                } else {

                    logger.error(
                        "Failed to publish registration event",
                        exception
                    );
                }
            });

        } catch (Exception exception) {

            logger.error(
                "Unable to publish student registration event",
                exception
            );
        }
    }
}