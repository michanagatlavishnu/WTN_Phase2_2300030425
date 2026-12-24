package com.example.marksservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.marksservice.model.Marks;

@Repository
public interface MarksRepository
        extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentId(Long studentId);
}