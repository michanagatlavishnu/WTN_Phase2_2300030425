package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.example.studentmanagement")
public class Day01Application {

    public static void main(String[] args) {
        SpringApplication.run(Day01Application.class, args);
    }
}