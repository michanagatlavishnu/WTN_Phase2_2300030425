package com.example.apigateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator gatewayRoutes(
            RouteLocatorBuilder builder) {

        return builder.routes()

            // Student Service
            .route("student-service", route -> route
                .path("/api/students", "/api/students/**")
                .filters(filter -> filter.stripPrefix(1))
                .uri("lb://STUDENT-SERVICE"))

            // Course Service
            .route("course-service", route -> route
                .path("/api/courses", "/api/courses/**")
                .filters(filter -> filter.stripPrefix(1))
                .uri("lb://COURSE-SERVICE"))

            // Marks Service
            .route("marks-service", route -> route
                .path("/api/marks", "/api/marks/**")
                .filters(filter -> filter.stripPrefix(1))
                .uri("lb://MARKS-SERVICE"))

            .build();
    }
}