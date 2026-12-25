package com.example.marksservice.consumer;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import com.example.marksservice.event.StudentEvent;
import tools.jackson.databind.ObjectMapper;
@Service
public class StudentEventConsumer {
    private static final Logger logger =
            LoggerFactory.getLogger(StudentEventConsumer.class);
    private final ObjectMapper objectMapper =
            new ObjectMapper();
    private final Map<Long, StudentEvent> registeredStudents =
            new ConcurrentHashMap<>();
    @KafkaListener(
            topics = "miniproject-student-events",
            groupId = "miniproject-marks-service-group")
    public void consumeStudentEvent(String message) {
        try {
            StudentEvent event =
                    objectMapper.readValue(
                            message, StudentEvent.class);
            if ("STUDENT_REGISTERED".equals(event.getEventType())
                    && event.getStudentId() != null) {
                registeredStudents.put(
                        event.getStudentId(), event);
                logger.info(
                        "Student registration event received: {}",
                        message);
                logger.info(
                        "Student registered in Marks Service: {}",
                        event.getStudentName());
            }
        } catch (Exception exception) {
            logger.error(
                    "Failed to process student registration event",
                    exception);
            throw new IllegalStateException(
                    "Student event processing failed", exception);
        }
    }
    public List<StudentEvent> getRegisteredStudents() {
        return List.copyOf(registeredStudents.values());
    }
}
