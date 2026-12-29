package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication(scanBasePackages = "com.example.studentservice")
@EntityScan("com.example.studentservice.model")
@EnableJpaRepositories("com.example.studentservice.repository")
public class Day08ConvertMonolithIntoMicroservicesApplication {

    public static void main(String[] args) {

        SpringApplication.run(
            Day08ConvertMonolithIntoMicroservicesApplication.class,
            args);
    }
}