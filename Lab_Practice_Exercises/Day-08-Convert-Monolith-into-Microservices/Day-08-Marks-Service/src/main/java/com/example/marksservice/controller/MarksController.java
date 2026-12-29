package com.example.marksservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.example.marksservice.model.Marks;
import com.example.marksservice.service.MarksService;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService service;

    public MarksController(MarksService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Marks addMarks(
            @Valid @RequestBody Marks marks) {

        return service.addMarks(marks);
    }

    @GetMapping
    public List<Marks> getAllMarks() {

        return service.getAllMarks();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(
            @PathVariable("id") Long id) {

        return service.getMarksById(id);
    }

    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(
            @PathVariable("studentId") Long studentId) {

        return service.getMarksByStudentId(studentId);
    }

    @PutMapping("/{id}")
    public Marks updateMarks(
            @PathVariable("id") Long id,
            @Valid @RequestBody Marks marks) {

        return service.updateMarks(id, marks);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteMarks(
            @PathVariable("id") Long id) {

        service.deleteMarks(id);

        return ResponseEntity.ok(
                "Marks deleted successfully");
    }
}