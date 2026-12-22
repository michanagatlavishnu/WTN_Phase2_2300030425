package com.example.studentmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentmanagement.model.Course;
import com.example.studentmanagement.model.Department;
import com.example.studentmanagement.repository.CourseRepository;

@Service
public class CourseService {

    private final CourseRepository repository;

    private final DepartmentService departmentService;

    public CourseService(CourseRepository repository,
                         DepartmentService departmentService) {

        this.repository = repository;
        this.departmentService = departmentService;
    }

    public Course addCourse(Course course) {

        if (course.getDepartment() == null ||
                course.getDepartment().getDepartmentId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department ID is required");
        }

        Department department =
                departmentService.getDepartmentById(
                        course.getDepartment().getDepartmentId());

        course.setCourseId(null);
        course.setDepartment(department);

        return repository.save(course);
    }

    public List<Course> getAllCourses() {
        return repository.findAll();
    }

    public Course getCourseById(Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Course not found with ID: " + id));
    }
}