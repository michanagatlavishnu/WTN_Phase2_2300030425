package com.capstone.authservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.capstone.authservice.model.Role;
import com.capstone.authservice.model.User;
import com.capstone.authservice.repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    @ConditionalOnProperty(
        name = "app.seed.enabled",
        havingValue = "true"
    )
    public CommandLineRunner initializeUsers(
            UserRepository repository,
            PasswordEncoder encoder,
            @Value("${app.seed.password}") String password) {

        return args -> {

            if (password.length() < 12) {

                throw new IllegalArgumentException(
                    "Demo password must have at least 12 characters"
                );
            }

            if (!repository.existsByUsername("admin")) {

                repository.save(new User(
                    "admin",
                    encoder.encode(password),
                    Role.ADMIN,
                    null
                ));
            }

            if (!repository.existsByUsername("faculty")) {

                repository.save(new User(
                    "faculty",
                    encoder.encode(password),
                    Role.FACULTY,
                    null
                ));
            }

            if (!repository.existsByUsername("student")) {

                repository.save(new User(
                    "student",
                    encoder.encode(password),
                    Role.STUDENT,
                    1L
                ));
            }

            System.out.println(
                "Demo users initialized successfully"
            );
        };
    }
}