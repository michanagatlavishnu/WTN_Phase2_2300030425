package com.capstone.studentservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.capstone.studentservice.model.Student;

public interface StudentRepository
        extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailAndStudentIdNot(
            String email, Long studentId);
}