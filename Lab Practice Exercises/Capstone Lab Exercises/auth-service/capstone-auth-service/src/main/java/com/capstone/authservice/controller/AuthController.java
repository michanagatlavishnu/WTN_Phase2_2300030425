package com.capstone.authservice.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.LoginRequest;
import com.capstone.authservice.service.AuthService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService service;

    public AuthController(AuthService service) {
        this.service = service;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequest request) {

        try {

            return ResponseEntity.ok(
                service.login(request)
            );

        } catch (ResponseStatusException ex) {

            return ResponseEntity
                .status(ex.getStatusCode())
                .body(Map.of(
                    "status", ex.getStatusCode().value(),
                    "message", ex.getReason() == null
                        ? "Request failed"
                        : ex.getReason()
                ));
        }
    }
}