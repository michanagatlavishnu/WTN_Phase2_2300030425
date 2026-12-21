package com.example.studentmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.studentmanagement.model.Student;

@Repository
public interface StudentRepository
        extends JpaRepository<Student, Long> {

    List<Student> findByDepartment_DepartmentName(
            String departmentName);

    @Query("SELECT s FROM Student s WHERE s.marks > :marks")
    List<Student> findStudentsAboveMarks(
            @Param("marks") double marks);

    @Query("SELECT s FROM Student s WHERE s.marks BETWEEN :min AND :max")
    List<Student> findStudentsByMarksRange(
            @Param("min") double min,
            @Param("max") double max);

    @Query("SELECT AVG(s.marks) FROM Student s")
    Double findAverageMarks();

    @Query("SELECT s FROM Student s WHERE s.department.departmentName = :department")
    List<Student> findStudentsByDepartment(
            @Param("department") String department);
}