package com.example.studentmanagement.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;

@Configuration
public class OpenAPIConfig {

    @Bean
    public OpenAPI studentManagementOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("Student Management REST API")
                        .version("1.0")
                        .description(
                            "Day-06 Wipro TalentNext - "
                            + "API Documentation using OpenAPI and Swagger UI"
                        )
                        .contact(new Contact()
                                .name("Michanagatla Vishnu")));
    }
}