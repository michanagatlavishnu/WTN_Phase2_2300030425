package com.example.studentmanagement.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import com.example.studentmanagement.model.Student;
import com.example.studentmanagement.service.StudentService;
import com.example.studentmanagement.exception.StudentNotFoundException;
import com.example.studentmanagement.exception.DuplicateStudentException;

@WebMvcTest(StudentController.class)
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private StudentService service;

    private Student student;

    @BeforeEach
    void setUp() {

        student = new Student(
                1,
                "Vishnu",
                "CSE",
                "vishnu@example.com",
                85.0
        );
    }

    // Test 1: Add student
    @Test
    void testAddStudent() throws Exception {

        when(service.addStudent(any(Student.class)))
                .thenReturn(student);

        String json = """
                {
                    "studentId": 1,
                    "studentName": "Vishnu",
                    "department": "CSE",
                    "email": "vishnu@example.com",
                    "marks": 85
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(1))
                .andExpect(jsonPath("$.studentName").value("Vishnu"));

        verify(service).addStudent(any(Student.class));
    }

    // Test 2: Get all students
    @Test
    void testGetAllStudents() throws Exception {

        when(service.getAllStudents())
                .thenReturn(List.of(student));

        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(1))
                .andExpect(jsonPath("$[0].studentName")
                        .value("Vishnu"));

        verify(service).getAllStudents();
    }

    // Test 3: Get student by ID
    @Test
    void testGetStudentById() throws Exception {

        when(service.getStudentById(1))
                .thenReturn(student);

        mockMvc.perform(get("/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.studentId").value(1))
                .andExpect(jsonPath("$.studentName").value("Vishnu"));

        verify(service).getStudentById(1);
    }

    // Test 4: Student not found
    @Test
    void testStudentNotFound() throws Exception {

        when(service.getStudentById(99))
                .thenThrow(new StudentNotFoundException(
                        "Student not found with ID: 99"));

        mockMvc.perform(get("/students/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error")
                        .value("Student Not Found"));
    }

    // Test 5: Update student
    @Test
    void testUpdateStudent() throws Exception {

        student.setMarks(98.0);

        when(service.updateStudent(eq(1), any(Student.class)))
                .thenReturn(student);

        String json = """
                {
                    "studentId": 1,
                    "studentName": "Vishnu",
                    "department": "CSE",
                    "email": "vishnu@example.com",
                    "marks": 98
                }
                """;

        mockMvc.perform(put("/students/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.marks").value(98.0));

        verify(service).updateStudent(eq(1), any(Student.class));
    }

    // Test 6: Delete student
    @Test
    void testDeleteStudent() throws Exception {

        doNothing().when(service).deleteStudent(1);

        mockMvc.perform(delete("/students/1"))
                .andExpect(status().isOk())
                .andExpect(content().string(
                        "Student deleted successfully"));

        verify(service).deleteStudent(1);
    }

    // Test 7: Duplicate student
    @Test
    void testDuplicateStudent() throws Exception {

        when(service.addStudent(any(Student.class)))
                .thenThrow(new DuplicateStudentException(
                        "Student already exists with ID: 1"));

        String json = """
                {
                    "studentId": 1,
                    "studentName": "Vishnu",
                    "department": "CSE",
                    "email": "vishnu@example.com",
                    "marks": 85
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    // Test 8: Empty student name
    @Test
    void testInvalidStudentName() throws Exception {

        String json = """
                {
                    "studentId": 2,
                    "studentName": "",
                    "department": "CSE",
                    "email": "rahul@example.com",
                    "marks": 75
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.studentName")
                        .value("Student name cannot be empty"));

        verifyNoInteractions(service);
    }

    // Test 9: Invalid email
    @Test
    void testInvalidEmail() throws Exception {

        String json = """
                {
                    "studentId": 2,
                    "studentName": "Rahul",
                    "department": "ECE",
                    "email": "invalidemail",
                    "marks": 75
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.email")
                        .value("Enter a valid email address"));

        verifyNoInteractions(service);
    }

    // Test 10: Invalid marks
    @Test
    void testInvalidMarks() throws Exception {

        String json = """
                {
                    "studentId": 2,
                    "studentName": "Rahul",
                    "department": "ECE",
                    "email": "rahul@example.com",
                    "marks": 150
                }
                """;

        mockMvc.perform(post("/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.marks")
                        .value("Marks cannot be greater than 100"));

        verifyNoInteractions(service);
    }
}