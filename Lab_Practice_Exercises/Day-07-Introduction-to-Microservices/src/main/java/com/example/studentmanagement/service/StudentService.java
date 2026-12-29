package com.example.studentmanagement.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.model.Department;
import com.example.studentmanagement.repository.StudentRepository;

@Service
public class StudentService {

    private final StudentRepository repository;

    private final DepartmentService departmentService;

    public StudentService(StudentRepository repository,
                          DepartmentService departmentService) {

        this.repository = repository;
        this.departmentService = departmentService;
    }

    public Student addStudent(Student student) {

        if (student.getDepartment() == null ||
                student.getDepartment().getDepartmentId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Department ID is required");
        }

        Department department =
                departmentService.getDepartmentById(
                        student.getDepartment().getDepartmentId());

        student.setStudentId(null);
        student.setDepartment(department);

        return repository.save(student);
    }

    public List<Student> getAllStudents() {
        return repository.findAll();
    }

    public Student getStudentById(Long id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Student not found with ID: " + id));
    }
}