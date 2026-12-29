package com.capstone.courseservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.capstone.courseservice.model.Course;

public interface CourseRepository
        extends JpaRepository<Course, Long> {

    boolean existsByCourseName(String courseName);

    boolean existsByCourseNameAndCourseIdNot(
            String courseName, Long courseId);
}