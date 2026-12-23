package com.example.marksservice;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class Day09MarksServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                Day09MarksServiceApplication.class, args);
    }
}