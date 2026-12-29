package com.example.studentmanagement.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.service.StudentService;

import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;

@RestController
@RequestMapping("/students")
@Tag(name = "Student Management",
     description = "REST APIs for managing student records")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    // POST API
    @Operation(
        summary = "Add a new student",
        description = "Creates and stores a new student in MySQL"
    )
    @ApiResponses({
        @ApiResponse(
            responseCode = "201",
            description = "Student created successfully",
            content = @Content(
                schema = @Schema(implementation = Student.class))
        ),
        @ApiResponse(responseCode = "400",
                     description = "Invalid student data",
                     content = @Content),
        @ApiResponse(responseCode = "409",
                     description = "Student already exists",
                     content = @Content)
    })
    @PostMapping
    public ResponseEntity<Student> addStudent(
            @Valid @RequestBody Student student) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.addStudent(student));
    }

    // GET all students
    @Operation(
        summary = "Get all students",
        description = "Retrieves all student records from the database"
    )
    @ApiResponse(
        responseCode = "200",
        description = "Students retrieved successfully"
    )
    @GetMapping
    public List<Student> getAllStudents() {

        return service.getAllStudents();
    }

    // GET student by ID
    @Operation(
        summary = "Get student by ID",
        description = "Retrieves a particular student using student ID"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200",
                     description = "Student found"),
        @ApiResponse(responseCode = "404",
                     description = "Student not found",
                     content = @Content)
    })
    @GetMapping("/{id}")
    public Student getStudentById(

            @Parameter(description = "Unique student ID",
                       example = "1", required = true)
            @PathVariable("id") Integer id) {

        return service.getStudentById(id);
    }

    // PUT API
    @Operation(
        summary = "Update student",
        description = "Updates an existing student's information"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200",
                     description = "Student updated successfully"),
        @ApiResponse(responseCode = "400",
                     description = "Invalid student data",
                     content = @Content),
        @ApiResponse(responseCode = "404",
                     description = "Student not found",
                     content = @Content)
    })
    @PutMapping("/{id}")
    public Student updateStudent(

            @Parameter(description = "ID of the student to update",
                       example = "1", required = true)
            @PathVariable("id") Integer id,

            @Valid @RequestBody Student student) {

        return service.updateStudent(id, student);
    }

    // DELETE API
    @Operation(
        summary = "Delete student",
        description = "Deletes a student record using student ID"
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200",
                     description = "Student deleted successfully"),
        @ApiResponse(responseCode = "404",
                     description = "Student not found",
                     content = @Content)
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteStudent(

            @Parameter(description = "ID of the student to delete",
                       example = "1", required = true)
            @PathVariable("id") Integer id) {

        service.deleteStudent(id);

        return ResponseEntity.ok("Student deleted successfully");
    }
}