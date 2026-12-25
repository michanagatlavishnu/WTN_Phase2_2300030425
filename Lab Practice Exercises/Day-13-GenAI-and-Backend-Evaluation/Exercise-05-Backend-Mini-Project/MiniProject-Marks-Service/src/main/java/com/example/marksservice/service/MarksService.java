package com.example.marksservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import com.example.marksservice.model.Marks;
import com.example.marksservice.repository.MarksRepository;

@Service
@Transactional(readOnly = true)
public class MarksService {

    private final MarksRepository repository;

    public MarksService(MarksRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Marks addMarks(Marks marks) {

        validateMarks(marks.getMarksObtained());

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
                        "Marks not found with ID: " + id));
    }

    public List<Marks> getMarksByStudentId(Long studentId) {

        return repository.findByStudentId(studentId);
    }

    @Transactional
    public Marks updateMarks(Long id, Marks marks) {

        validateMarks(marks.getMarksObtained());

        Marks existing = getMarksById(id);

        existing.setStudentId(marks.getStudentId());
        existing.setCourseId(marks.getCourseId());
        existing.setMarksObtained(marks.getMarksObtained());

        return repository.save(existing);
    }

    @Transactional
    public void deleteMarks(Long id) {

        Marks marks = getMarksById(id);

        repository.delete(marks);
    }

    private void validateMarks(Double marks) {

        if (marks == null || !Double.isFinite(marks)
                || marks < 0 || marks > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Marks must be between 0 and 100");
        }
    }
}