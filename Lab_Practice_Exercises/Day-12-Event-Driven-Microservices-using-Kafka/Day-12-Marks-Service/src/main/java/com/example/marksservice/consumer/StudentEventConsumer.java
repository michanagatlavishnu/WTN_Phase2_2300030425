package com.example.marksservice.consumer;

import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.Map;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import com.example.marksservice.event.StudentEvent;

import tools.jackson.databind.ObjectMapper;

@Service
public class StudentEventConsumer {

    private final ObjectMapper objectMapper;

    private final Map<Long, StudentEvent> receivedEvents =
            new ConcurrentHashMap<>();

    public StudentEventConsumer(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @KafkaListener(
        topics = "student-events",
        groupId = "marks-service-group"
    )
    public void consumeStudentEvent(String message) {

        StudentEvent event = objectMapper.readValue(
                message, StudentEvent.class);

        if ("STUDENT_REGISTERED".equals(event.getEventType())) {

            receivedEvents.put(event.getStudentId(), event);

            System.out.println(
                    "======================================");

            System.out.println(
                    "Student registration event received");

            System.out.println(
                    "Student ID: " + event.getStudentId());

            System.out.println(
                    "Student Name: " + event.getStudentName());

            System.out.println(
                    "Email: " + event.getEmail());

            System.out.println(
                    "Department: " + event.getDepartment());

            System.out.println(
                    "Event Type: " + event.getEventType());

            System.out.println(
                    "Student registered in Marks Service event list");

            System.out.println(
                    "======================================");
        }
    }

    public List<StudentEvent> getReceivedEvents() {

        return List.copyOf(receivedEvents.values());
    }
}