package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.example.courseservice")
@EntityScan("com.example.courseservice.model")
@EnableJpaRepositories("com.example.courseservice.repository")
public class Day08CourseServiceApplication {

    public static void main(String[] args) {

        SpringApplication.run(
                Day08CourseServiceApplication.class, args);
    }
}