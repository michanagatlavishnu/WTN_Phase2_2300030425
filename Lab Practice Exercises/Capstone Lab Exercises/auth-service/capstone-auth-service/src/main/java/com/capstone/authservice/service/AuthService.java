package com.capstone.authservice.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.AuthResponse;
import com.capstone.authservice.dto.LoginRequest;
import com.capstone.authservice.model.User;
import com.capstone.authservice.repository.UserRepository;
import com.capstone.authservice.security.JwtService;

@Service
public class AuthService {

    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {

        User user = repository
            .findByUsername(request.username())
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Invalid username or password"
                )
            );

        if (!passwordEncoder.matches(
                request.password(),
                user.getPassword())) {

            throw new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Invalid username or password"
            );
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(
            token,
            "Bearer",
            user.getUsername(),
            user.getRole().name(),
            user.getStudentId()
        );
    }
}