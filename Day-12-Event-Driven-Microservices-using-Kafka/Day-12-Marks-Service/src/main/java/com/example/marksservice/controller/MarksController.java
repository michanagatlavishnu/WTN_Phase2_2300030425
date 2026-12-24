package com.example.marksservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.example.marksservice.model.Marks;
import com.example.marksservice.service.MarksService;
import com.example.marksservice.event.StudentEvent;
import com.example.marksservice.consumer.StudentEventConsumer;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService service;
    private final StudentEventConsumer consumer;

    public MarksController(MarksService service,
                           StudentEventConsumer consumer) {

        this.service = service;
        this.consumer = consumer;
    }

    @PostMapping
    public ResponseEntity<Marks> addMarks(
            @Valid @RequestBody Marks marks) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.addMarks(marks));
    }

    @GetMapping
    public List<Marks> getAllMarks() {

        return service.getAllMarks();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable Long id) {

        return service.getMarksById(id);
    }

    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(
            @PathVariable Long studentId) {

        return service.getMarksByStudentId(studentId);
    }

    @PutMapping("/{id}")
    public Marks updateMarks(
            @PathVariable Long id,
            @Valid @RequestBody Marks marks) {

        return service.updateMarks(id, marks);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteMarks(
            @PathVariable Long id) {

        service.deleteMarks(id);

        return ResponseEntity.ok(
                "Marks deleted successfully");
    }

    @GetMapping("/registered-students")
    public List<StudentEvent> getRegisteredStudents() {

        return consumer.getReceivedEvents();
    }
}