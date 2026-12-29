package com.example.marksservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.marksservice.model.Marks;
import com.example.marksservice.repository.MarksRepository;

@Service
public class MarksService {

    private final MarksRepository repository;

    public MarksService(MarksRepository repository) {
        this.repository = repository;
    }

    public Marks addMarks(Marks marks) {

        marks.setMarksId(null);

        return repository.save(marks);
    }

    public List<Marks> getAllMarks() {

        return repository.findAll();
    }

    public Marks getMarksById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Marks not found with ID: " + id
                    ));
    }

    public List<Marks> getMarksByStudentId(Long studentId) {

        return repository.findByStudentId(studentId);
    }

    public Marks updateMarks(Long id, Marks marks) {

        Marks existing = getMarksById(id);

        existing.setStudentId(marks.getStudentId());
        existing.setCourseId(marks.getCourseId());
        existing.setMarksObtained(marks.getMarksObtained());

        return repository.save(existing);
    }

    public void deleteMarks(Long id) {

        Marks marks = getMarksById(id);

        repository.delete(marks);
    }
}