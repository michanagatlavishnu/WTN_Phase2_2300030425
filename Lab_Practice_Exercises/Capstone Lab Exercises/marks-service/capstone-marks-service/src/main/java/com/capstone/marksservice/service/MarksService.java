package com.capstone.marksservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import com.capstone.marksservice.model.Marks;
import com.capstone.marksservice.repository.MarksRepository;
import com.capstone.marksservice.dto.StudentDTO;
import com.capstone.marksservice.dto.CourseDTO;
import com.capstone.marksservice.dto.MarksDetailsDTO;

@Service
public class MarksService {

    private final MarksRepository repository;
    private final ResilientClientService resilientClientService;

    public MarksService(
            MarksRepository repository,
            ResilientClientService resilientClientService) {

        this.repository = repository;
        this.resilientClientService = resilientClientService;
    }

    public List<Marks> getAllMarks() {
        return repository.findAll();
    }

    public Marks getMarksById(Long id) {

        return repository.findById(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Marks record not found"
                )
            );
    }

    public List<Marks> getMarksByStudent(Long studentId) {

        return repository.findByStudentId(studentId);
    }

    public List<Marks> getMarksByCourse(Long courseId) {

        return repository.findByCourseId(courseId);
    }

    private StudentDTO validateStudent(Long studentId) {

        return resilientClientService.getStudent(studentId);
    }

    private CourseDTO validateCourse(Long courseId) {

        return resilientClientService.getCourse(courseId);
    }

    @Transactional
    public Marks addMarks(Marks marks) {

        validateStudent(marks.getStudentId());
        validateCourse(marks.getCourseId());

        if (repository.existsByStudentIdAndCourseId(
                marks.getStudentId(),
                marks.getCourseId())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Marks already exist"
            );
        }

        marks.setMarkId(null);

        return saveMarks(marks);
    }

    @Transactional
    public Marks updateMarks(Long id, Marks marks) {

        Marks existing = getMarksById(id);

        validateStudent(marks.getStudentId());
        validateCourse(marks.getCourseId());

        if (repository
                .existsByStudentIdAndCourseIdAndMarkIdNot(
                    marks.getStudentId(),
                    marks.getCourseId(),
                    id)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Duplicate marks record"
            );
        }

        existing.setStudentId(marks.getStudentId());
        existing.setCourseId(marks.getCourseId());
        existing.setMarks(marks.getMarks());

        return saveMarks(existing);
    }

    @Transactional
    public void deleteMarks(Long id) {

        repository.delete(getMarksById(id));
    }

    private Marks saveMarks(Marks marks) {

        try {
            return repository.saveAndFlush(marks);

        } catch (DataIntegrityViolationException ex) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Duplicate marks record",
                ex
            );
        }
    }

    public MarksDetailsDTO getMarksDetails(Long id) {

        Marks marks = getMarksById(id);

        StudentDTO student =
            validateStudent(marks.getStudentId());

        CourseDTO course =
            validateCourse(marks.getCourseId());

        return new MarksDetailsDTO(
            marks.getMarkId(),
            student.studentId(),
            student.studentName(),
            course.courseId(),
            course.courseName(),
            marks.getMarks(),
            marks.getMarks() >= 35 ? "PASS" : "FAIL"
        );
    }
}