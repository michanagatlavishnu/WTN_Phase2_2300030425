package com.example.courseservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class MiniProjectCourseServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            MiniProjectCourseServiceApplication.class, args);
    }
}