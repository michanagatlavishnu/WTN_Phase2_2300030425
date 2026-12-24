package com.example.studentmanagement.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import com.example.studentmanagement.model.Marks;
import com.example.studentmanagement.service.MarksService;

@RestController
@RequestMapping("/marks")
public class MarksController {

    private final MarksService service;

    public MarksController(MarksService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Marks addMarks(@Valid @RequestBody Marks marks) {
        return service.addMarks(marks);
    }

    @GetMapping
    public List<Marks> getAllMarks() {
        return service.getAllMarks();
    }

    @GetMapping("/{id}")
    public Marks getMarksById(@PathVariable("id") Long id) {
        return service.getMarksById(id);
    }

    @GetMapping("/student/{studentId}")
    public List<Marks> getMarksByStudentId(
            @PathVariable("studentId") Long studentId) {

        return service.getMarksByStudentId(studentId);
    }
}