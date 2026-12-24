package com.example.marksservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.marksservice.model.Marks;

public interface MarksRepository
        extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentId(Long studentId);
}