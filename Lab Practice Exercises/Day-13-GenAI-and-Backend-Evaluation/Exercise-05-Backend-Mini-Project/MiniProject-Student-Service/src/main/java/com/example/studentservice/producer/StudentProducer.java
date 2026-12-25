package com.example.studentservice.producer;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;
import com.example.studentservice.event.StudentEvent;
import tools.jackson.databind.ObjectMapper;
@Service
public class StudentProducer {
    private static final Logger logger =
            LoggerFactory.getLogger(StudentProducer.class);
    private static final String TOPIC =
            "miniproject-student-events";
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();
    public StudentProducer(
            KafkaTemplate<String, String> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT)
    public void sendStudentEvent(StudentEvent event) {
        try {
            String message =
                    objectMapper.writeValueAsString(event);
            kafkaTemplate.send(
                    TOPIC,
                    String.valueOf(event.getStudentId()),
                    message
            ).whenComplete((result, exception) -> {
                if (exception == null) {
                    logger.info(
                            "Student registration event published: {}",
                            message);
                } else {
                    logger.error(
                            "Failed to publish student event",
                            exception);
                }
            });
        } catch (Exception exception) {
            logger.error(
                    "Error processing student event",
                    exception);
        }
    }
}
