
package com.example.studentservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
@Configuration
public class OpenAPIConfig {

    @Bean
    public OpenAPI studentServiceOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Student Registration Service API")
                        .description(
                            "REST API documentation for Student "
                            + "Management Microservices Application. "
                            + "Includes student CRUD operations, "
                            + "OpenFeign, Resilience4J and Kafka integration.")
                        .version("1.0")
                        .contact(new Contact()
                                .name("Michanagatla Vishnu")));
    }
}
