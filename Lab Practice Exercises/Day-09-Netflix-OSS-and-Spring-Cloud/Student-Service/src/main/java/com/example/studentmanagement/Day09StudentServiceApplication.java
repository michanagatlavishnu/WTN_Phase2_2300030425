package com.example.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication(scanBasePackages = "com.example.studentservice")
@EntityScan("com.example.studentservice.model")
@EnableJpaRepositories("com.example.studentservice.repository")
@EnableDiscoveryClient
@EnableFeignClients(basePackages = "com.example.studentservice.client")
public class Day09StudentServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                Day09StudentServiceApplication.class, args);
    }
}