package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class Day09NetflixOssAndSpringCloudApplication {

    public static void main(String[] args) {
        SpringApplication.run(
            Day09NetflixOssAndSpringCloudApplication.class, args);
    }
}