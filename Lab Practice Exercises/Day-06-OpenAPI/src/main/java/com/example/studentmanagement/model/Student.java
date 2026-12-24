package com.example.studentmanagement.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import io.swagger.v3.oas.annotations.media.Schema;

@Entity
@Table(name = "students")
@Schema(description = "Student information")
public class Student {

    @Id
    @NotNull
    @Schema(description = "Unique student ID", example = "1")
    private Integer studentId;

    @NotBlank
    @Schema(description = "Full name of the student", example = "Vishnu")
    private String studentName;

    @Schema(description = "Student department", example = "CSE")
    private String department;

    @NotBlank
    @Email
    @Schema(description = "Student email address", example = "vishnu@example.com")
    private String email;

    @NotNull
    @Min(0)
    @Max(100)
    @Schema(description = "Student marks", example = "85",
            minimum = "0", maximum = "100")
    private Double marks;

    public Student() {
    }

    public Student(Integer studentId, String studentName,
                   String department, String email, Double marks) {

        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.email = email;
        this.marks = marks;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Double getMarks() {
        return marks;
    }

    public void setMarks(Double marks) {
        this.marks = marks;
    }
}