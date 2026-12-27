package com.capstone.courseservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import com.capstone.courseservice.model.Course;
import com.capstone.courseservice.repository.CourseRepository;

@Service
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    public List<Course> getAllCourses() {
        return repository.findAll();
    }

    public Course getCourseById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found"
                    )
                );
    }

    @Transactional
    public Course addCourse(Course course) {

        if (repository.existsByCourseName(
                course.getCourseName())) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Course already exists"
            );
        }

        course.setCourseId(null);

        return saveCourse(course);
    }

    @Transactional
    public Course updateCourse(Long id, Course course) {

        Course existing = getCourseById(id);

        if (repository.existsByCourseNameAndCourseIdNot(
                course.getCourseName(), id)) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Course already exists"
            );
        }

        existing.setCourseName(course.getCourseName());
        existing.setDuration(course.getDuration());

        return saveCourse(existing);
    }

    @Transactional
    public void deleteCourse(Long id) {

        Course course = getCourseById(id);

        repository.delete(course);
    }

    private Course saveCourse(Course course) {

        try {
            return repository.saveAndFlush(course);

        } catch (DataIntegrityViolationException ex) {

            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Course data conflicts with existing records",
                ex
            );
        }
    }
}