package com.capstone.marksservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.capstone.marksservice.model.Marks;

public interface MarksRepository
        extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentId(Long studentId);

    List<Marks> findByCourseId(Long courseId);

    boolean existsByStudentIdAndCourseId(
            Long studentId, Long courseId);

    boolean existsByStudentIdAndCourseIdAndMarkIdNot(
            Long studentId, Long courseId, Long markId);
}