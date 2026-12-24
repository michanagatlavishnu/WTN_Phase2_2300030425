package com.example.apigateway.config;

import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GatewayConfig {

    @Bean
    public RouteLocator customRouteLocator(
            RouteLocatorBuilder builder) {

        return builder.routes()

                .route("student-service", r -> r
                        .path("/api/students", "/api/students/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://STUDENT-SERVICE"))

                .route("course-service", r -> r
                        .path("/api/courses", "/api/courses/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://COURSE-SERVICE"))

                .route("marks-service", r -> r
                        .path("/api/marks", "/api/marks/**")
                        .filters(f -> f.stripPrefix(1))
                        .uri("lb://MARKS-SERVICE"))

                .build();
    }
}