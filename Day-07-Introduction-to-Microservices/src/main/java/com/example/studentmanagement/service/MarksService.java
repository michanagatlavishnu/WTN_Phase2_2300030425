package com.example.studentmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentmanagement.model.Marks;
import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.model.Course;
import com.example.studentmanagement.repository.MarksRepository;

@Service
public class MarksService {

    private final MarksRepository repository;

    private final StudentService studentService;

    private final CourseService courseService;

    public MarksService(MarksRepository repository,
                        StudentService studentService,
                        CourseService courseService) {

        this.repository = repository;
        this.studentService = studentService;
        this.courseService = courseService;
    }

    public Marks addMarks(Marks marks) {

        if (marks.getStudent() == null ||
                marks.getStudent().getStudentId() == null ||
                marks.getCourse() == null ||
                marks.getCourse().getCourseId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Student ID and Course ID are required");
        }

        if (marks.getMarksObtained() == null ||
                !Double.isFinite(marks.getMarksObtained()) ||
                marks.getMarksObtained() < 0 ||
                marks.getMarksObtained() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Marks must be between 0 and 100");
        }

        Student student = studentService.getStudentById(
                marks.getStudent().getStudentId());

        Course course = courseService.getCourseById(
                marks.getCourse().getCourseId());

        marks.setMarksId(null);
        marks.setStudent(student);
        marks.setCourse(course);

        return repository.save(marks);
    }

    public List<Marks> getAllMarks() {
        return repository.findAll();
    }

    public Marks getMarksById(Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Marks not found with ID: " + id));
    }

    public List<Marks> getMarksByStudentId(Long studentId) {

        studentService.getStudentById(studentId);

        return repository.findByStudent_StudentId(studentId);
    }
}