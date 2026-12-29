package com.capstone.studentservice.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import com.capstone.studentservice.model.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {

    boolean existsByEmail(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailAndStudentIdNot(String email, Long studentId);

    boolean existsByEmailIgnoreCaseAndStudentIdNot(String email, Long studentId);

    Optional<Student> findByEmailIgnoreCase(String email);
}
