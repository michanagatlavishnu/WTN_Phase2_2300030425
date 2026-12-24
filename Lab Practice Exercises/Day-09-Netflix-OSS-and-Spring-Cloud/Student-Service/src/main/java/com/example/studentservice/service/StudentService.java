package com.example.studentservice.service;

import java.util.List;
import java.util.Map;
import java.util.LinkedHashMap;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.studentservice.model.Student;
import com.example.studentservice.repository.StudentRepository;
import com.example.studentservice.client.CourseClient;
import com.example.studentservice.dto.CourseDTO;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final CourseClient courseClient;

    public StudentService(StudentRepository repository,
                          CourseClient courseClient) {

        this.repository = repository;
        this.courseClient = courseClient;
    }

    public Student addStudent(Student student) {
        student.setStudentId(null);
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

    public Student updateStudent(Long id, Student student) {

        Student existing = getStudentById(id);

        existing.setStudentName(student.getStudentName());
        existing.setEmail(student.getEmail());
        existing.setDepartment(student.getDepartment());

        return repository.save(existing);
    }

    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        repository.delete(student);
    }

    public Map<String, Object> getStudentWithCourse(
            Long studentId, Long courseId) {

        Student student = getStudentById(studentId);

        CourseDTO course = courseClient.getCourseById(courseId);

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("student", student);
        response.put("course", course);

        return response;
    }
}