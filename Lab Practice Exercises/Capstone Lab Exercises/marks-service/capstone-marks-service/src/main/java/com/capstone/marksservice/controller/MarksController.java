package com.capstone.marksservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.capstone.marksservice.dto.MarksDetailsDTO;
import jakarta.validation.Valid;

import com.capstone.marksservice.model.Marks;
import com.capstone.marksservice.service.MarksService;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService service;

    public MarksController(MarksService service) {
        this.service = service;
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
    public List<Marks> getMarksByStudent(
            @PathVariable Long studentId) {

        return service.getMarksByStudent(studentId);
    }

    @GetMapping("/course/{courseId}")
    public List<Marks> getMarksByCourse(
            @PathVariable Long courseId) {

        return service.getMarksByCourse(courseId);
    }

    @PostMapping
    public ResponseEntity<Marks> addMarks(
            @Valid @RequestBody Marks marks) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.addMarks(marks));
    }

    @PutMapping("/{id}")
    public Marks updateMarks(
            @PathVariable Long id,
            @Valid @RequestBody Marks marks) {

        return service.updateMarks(id, marks);
    }
    @GetMapping("/details/{id}")
    public MarksDetailsDTO getMarksDetails(
            @PathVariable Long id) {

        return service.getMarksDetails(id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMarks(
            @PathVariable Long id) {

        service.deleteMarks(id);

        return ResponseEntity.noContent().build();
    }
}