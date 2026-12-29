package com.example.apigateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class Day10SpringCloudGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                Day10SpringCloudGatewayApplication.class, args);
    }
}