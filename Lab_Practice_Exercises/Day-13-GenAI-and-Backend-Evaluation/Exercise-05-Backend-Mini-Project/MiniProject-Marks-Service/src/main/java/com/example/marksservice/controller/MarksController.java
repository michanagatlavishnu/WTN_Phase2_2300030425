package com.example.marksservice.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import com.example.marksservice.model.Marks;
import com.example.marksservice.service.MarksService;
import com.example.marksservice.consumer.StudentEventConsumer;
import com.example.marksservice.event.StudentEvent;
@RestController
@RequestMapping("/marks")
public class MarksController {
    private final MarksService marksService;
    private final StudentEventConsumer studentEventConsumer;
    public MarksController(
            MarksService marksService,
            StudentEventConsumer studentEventConsumer) {
        this.marksService = marksService;
        this.studentEventConsumer = studentEventConsumer;
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Marks addMarks(@Valid @RequestBody Marks marks) {
        return marksService.addMarks(marks);
    }
    @GetMapping
    public List<Marks> getAllMarks() {
        return marksService.getAllMarks();
    }
    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable Long id) {
        return marksService.getMarksById(id);
    }
    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(
            @PathVariable Long studentId) {
        return marksService.getMarksByStudentId(studentId);
    }

    @PutMapping("/{id}")
    public Marks updateMarks(
            @PathVariable Long id,
            @Valid @RequestBody Marks marks) {
        return marksService.updateMarks(id, marks);
    }
    @DeleteMapping("/{id}")
    public String deleteMarks(@PathVariable Long id) {
        marksService.deleteMarks(id);
        return "Marks deleted successfully";
    }
    // Retrieve students registered through Kafka
    @GetMapping("/registered-students")
    public List<StudentEvent> getRegisteredStudents() {
        return studentEventConsumer.getRegisteredStudents();
    }
}
