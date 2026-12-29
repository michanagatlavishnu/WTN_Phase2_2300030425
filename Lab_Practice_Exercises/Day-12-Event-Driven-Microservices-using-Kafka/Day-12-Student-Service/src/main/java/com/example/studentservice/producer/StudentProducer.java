
package com.example.studentservice.producer;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

import com.example.studentservice.event.StudentEvent;

import tools.jackson.databind.ObjectMapper;

@Service
public class StudentProducer {

    private static final String TOPIC = "student-events";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public StudentProducer(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper) {

        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    public void sendStudentEvent(StudentEvent event) {

        String message = objectMapper.writeValueAsString(event);

        kafkaTemplate.send(
                TOPIC,
                String.valueOf(event.getStudentId()),
                message
        ).whenComplete((result, exception) -> {

            if (exception == null) {
                System.out.println(
                        "Student registration event published: "
                        + message);
            } else {
                System.err.println(
                        "Failed to publish student event: "
                        + exception.getMessage());
            }
        });
    }
}
