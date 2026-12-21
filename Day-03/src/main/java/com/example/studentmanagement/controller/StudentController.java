package com.example.studentmanagement.controller;

import java.util.List;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.model.Department;
import com.example.studentmanagement.model.Course;

import com.example.studentmanagement.repository.StudentRepository;
import com.example.studentmanagement.repository.DepartmentRepository;
import com.example.studentmanagement.repository.CourseRepository;

@RestController
@RequestMapping("/students")
public class StudentController {

    @Autowired
    private StudentRepository repository;

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private CourseRepository courseRepository;

    // Add student with entity relationships
    @PostMapping
    @Transactional
    public Student addStudent(@RequestBody Student student) {

        if (student.getDepartment() != null) {

            Long departmentId =
                    student.getDepartment().getDepartmentId();

            Department department = departmentRepository
                    .findById(departmentId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Department not found"));

            student.setDepartment(department);
        }

        List<Course> courses = new ArrayList<>();

        if (student.getCourses() != null) {

            for (Course course : student.getCourses()) {

                Course existingCourse = courseRepository
                        .findById(course.getCourseId())
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Course not found"));

                courses.add(existingCourse);
            }
        }

        student.setCourses(courses);

        return repository.save(student);
    }

    // Retrieve all students
    @GetMapping
    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    // Retrieve student by ID
    @GetMapping("/{id}")
    public Student getStudentById(@PathVariable Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found"));
    }

    // Exercise 1: Pagination
    @GetMapping("/page")
    public Page<Student> getStudentsByPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "2") int size) {

        return repository.findAll(
                PageRequest.of(page, size,
                        Sort.by("studentId")));
    }

    // Exercise 1: Sort by student name
    @GetMapping("/sort/name")
    public List<Student> sortByName() {

        return repository.findAll(
                Sort.by(Sort.Direction.ASC, "studentName"));
    }

    // Exercise 1: Sort by marks
    @GetMapping("/sort/marks")
    public List<Student> sortByMarks() {

        return repository.findAll(
                Sort.by(Sort.Direction.DESC, "marks"));
    }

    // Exercise 1: Filter by department
    @GetMapping("/department/{name}")
    public List<Student> getByDepartment(
            @PathVariable String name) {

        return repository
                .findByDepartment_DepartmentName(name);
    }

    // Exercise 3: JPQL - Marks greater than
    @GetMapping("/jpql/marks/{marks}")
    public List<Student> getAboveMarks(
            @PathVariable double marks) {

        return repository.findStudentsAboveMarks(marks);
    }

    // Exercise 3: JPQL - Marks range
    @GetMapping("/jpql/range")
    public List<Student> getByMarksRange(
            @RequestParam double min,
            @RequestParam double max) {

        return repository.findStudentsByMarksRange(min, max);
    }

    // Exercise 3: JPQL - Average marks
    @GetMapping("/jpql/average")
    public Double getAverageMarks() {

        return repository.findAverageMarks();
    }

    // Exercise 3: JPQL - Department
    @GetMapping("/jpql/department/{name}")
    public List<Student> getDepartmentUsingJPQL(
            @PathVariable String name) {

        return repository.findStudentsByDepartment(name);
    }
}