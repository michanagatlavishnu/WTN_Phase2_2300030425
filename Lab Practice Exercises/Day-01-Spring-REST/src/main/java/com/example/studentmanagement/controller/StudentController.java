package com.example.studentmanagement.controller;

import java.util.ArrayList;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.studentmanagement.model.Student;

@RestController
@RequestMapping("/students")
public class StudentController {

    private final List<Student> students = new ArrayList<>();

    // Sample student records
    public StudentController() {
        students.add(new Student(1, "Vishnu", "CSE",
                "vishnu@example.com", 85));

        students.add(new Student(2, "Rahul", "ECE",
                "rahul@example.com", 90));
    }

    // GET - Display all students
    @GetMapping
    public List<Student> getAllStudents() {
        return students;
    }

    // GET - Display student by ID
    @GetMapping("/{id}")
    public ResponseEntity<Student> getStudentById(
            @PathVariable("id") int id) {

        for (Student student : students) {
            if (student.getStudentId() == id) {
                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.notFound().build();
    }

    // POST - Add a new student
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @RequestBody Student student) {

        for (Student existing : students) {
            if (existing.getStudentId() == student.getStudentId()) {
                return ResponseEntity.status(HttpStatus.CONFLICT).build();
            }
        }

        students.add(student);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(student);
    }

    // PUT - Update student details
    @PutMapping("/{id}")
    public ResponseEntity<Student> updateStudent(
            @PathVariable("id") int id,
            @RequestBody Student updatedStudent) {

        for (Student student : students) {
            if (student.getStudentId() == id) {

                student.setStudentName(updatedStudent.getStudentName());
                student.setDepartment(updatedStudent.getDepartment());
                student.setEmail(updatedStudent.getEmail());
                student.setMarks(updatedStudent.getMarks());

                return ResponseEntity.ok(student);
            }
        }

        return ResponseEntity.notFound().build();
    }

    // DELETE - Delete student
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(
            @PathVariable("id") int id) {

        boolean removed = students.removeIf(
                student -> student.getStudentId() == id);

        if (removed) {
            return ResponseEntity.ok("Student deleted successfully");
        }

        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body("Student not found");
    }
}