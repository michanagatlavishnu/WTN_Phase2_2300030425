package com.capstone.studentservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class CapstoneStudentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            CapstoneStudentServiceApplication.class, args
        );
    }
}