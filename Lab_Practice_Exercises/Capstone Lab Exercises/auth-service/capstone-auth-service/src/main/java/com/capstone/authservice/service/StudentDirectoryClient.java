package com.capstone.authservice.service;

import java.net.URI;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.capstone.authservice.dto.StudentRecordDTO;

@Component
public class StudentDirectoryClient {

    private final DiscoveryClient discoveryClient;
    private final RestClient restClient;
    private final String fallbackBaseUrl;

    public StudentDirectoryClient(
            DiscoveryClient discoveryClient,
            @Value("${student.service.url:http://localhost:8081}") String fallbackBaseUrl) {
        this.discoveryClient = discoveryClient;
        this.restClient = RestClient.create();
        this.fallbackBaseUrl = fallbackBaseUrl;
    }

    public StudentRecordDTO createOrLinkStudent(
            String studentName,
            String email,
            String department,
            String adminBearerToken) {

        String baseUrl = resolveStudentServiceBaseUrl();

        try {
            return restClient.post()
                .uri(baseUrl + "/students")
                .header(HttpHeaders.AUTHORIZATION, adminBearerToken)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of(
                    "studentName", studentName,
                    "email", email,
                    "department", department
                ))
                .retrieve()
                .body(StudentRecordDTO.class);

        } catch (HttpClientErrorException.Conflict ex) {
            // Idempotent recovery: if student record was already created (e.g., partial failure retry),
            // look it up by normalized email and link the existing studentId without creating duplicates.
            return findStudentByEmail(email, adminBearerToken);

        } catch (HttpClientErrorException.Forbidden | HttpClientErrorException.Unauthorized ex) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Administrator authorization failed while provisioning the student record."
            );

        } catch (HttpClientErrorException.BadRequest ex) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Student details were rejected by the Student Service."
            );

        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Student Service is temporarily unavailable. Please retry approval shortly."
            );
        }
    }

    public StudentRecordDTO findStudentByEmail(String email, String adminBearerToken) {
        String baseUrl = resolveStudentServiceBaseUrl();
        try {
            StudentRecordDTO found = restClient.get()
                .uri(uriBuilder -> URI.create(baseUrl + "/students/by-email?email=" +
                    java.net.URLEncoder.encode(email, java.nio.charset.StandardCharsets.UTF_8)))
                .header(HttpHeaders.AUTHORIZATION, adminBearerToken)
                .retrieve()
                .body(StudentRecordDTO.class);

            if (found == null || found.studentId() == null) {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A conflicting student email exists, but the record could not be retrieved."
                );
            }
            return found;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "A student record with this email already exists and could not be linked."
            );
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Student Service is temporarily unavailable. Please retry approval shortly."
            );
        }
    }

    public StudentRecordDTO getStudentById(Long studentId, String adminBearerToken) {
        String baseUrl = resolveStudentServiceBaseUrl();
        try {
            StudentRecordDTO found = restClient.get()
                .uri(baseUrl + "/students/" + studentId)
                .header(HttpHeaders.AUTHORIZATION, adminBearerToken)
                .retrieve()
                .body(StudentRecordDTO.class);

            if (found == null || found.studentId() == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found.");
            }
            return found;
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found: " + studentId);
        } catch (RestClientException ex) {
            throw new ResponseStatusException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Student Service is temporarily unavailable. Please try again shortly."
            );
        }
    }

    private String resolveStudentServiceBaseUrl() {
        List<ServiceInstance> instances = discoveryClient.getInstances("student-service");
        if (instances != null && !instances.isEmpty()) {
            return instances.get(0).getUri().toString();
        }
        return fallbackBaseUrl;
    }
}
