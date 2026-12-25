package com.example.courseservice.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import com.example.courseservice.model.Course;
import com.example.courseservice.repository.CourseRepository;

@Service
@Transactional(readOnly = true)
public class CourseService {

    private final CourseRepository repository;

    public CourseService(CourseRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public Course addCourse(Course course) {

        course.setCourseId(null);

        return repository.save(course);
    }

    public List<Course> getAllCourses() {

        return repository.findAll();
    }

    public Course getCourseById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found with ID: " + id));
    }

    @Transactional
    public Course updateCourse(Long id, Course course) {

        Course existing = getCourseById(id);

        existing.setCourseName(course.getCourseName());
        existing.setCredits(course.getCredits());
        existing.setDepartment(course.getDepartment());

        return repository.save(existing);
    }

    @Transactional
    public void deleteCourse(Long id) {

        Course course = getCourseById(id);

        repository.delete(course);
    }
}