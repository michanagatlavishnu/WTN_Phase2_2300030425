package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.example.marksservice")
@EntityScan("com.example.marksservice.model")
@EnableJpaRepositories("com.example.marksservice.repository")
public class Day08MarksServiceApplication {

    public static void main(String[] args) {

        SpringApplication.run(
                Day08MarksServiceApplication.class, args);
    }
}