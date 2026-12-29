package com.capstone.studentservice.config;

import java.util.Base64;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import jakarta.servlet.DispatcherType;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.core.Authentication;

@Configuration
public class SecurityConfig {

    @Bean
    public JwtDecoder jwtDecoder(
            @Value("${jwt.secret}") String secret) {

        SecretKey key = new SecretKeySpec(
            Base64.getDecoder().decode(secret),
            "HmacSHA256"
        );

        NimbusJwtDecoder decoder =
            NimbusJwtDecoder.withSecretKey(key)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();

        decoder.setJwtValidator(
            JwtValidators.createDefaultWithIssuer(
                "capstone-auth-service"
            )
        );

        return decoder;
    }

    @Bean
    public JwtAuthenticationConverter jwtConverter() {

        JwtGrantedAuthoritiesConverter converter =
            new JwtGrantedAuthoritiesConverter();

        converter.setAuthoritiesClaimName("role");
        converter.setAuthorityPrefix("ROLE_");

        JwtAuthenticationConverter jwtConverter =
            new JwtAuthenticationConverter();

        jwtConverter.setJwtGrantedAuthoritiesConverter(
            converter
        );

        return jwtConverter;
    }

    private boolean canViewStudent(
            Authentication authentication,
            RequestAuthorizationContext context) {

        if (!(authentication instanceof JwtAuthenticationToken jwt)) {
            return false;
        }

        String role = jwt.getToken()
            .getClaimAsString("role");

        if ("ADMIN".equals(role)
                || "FACULTY".equals(role)) {
            return true;
        }

        Object studentId =
            jwt.getToken().getClaims().get("studentId");

        String requestedId =
            context.getVariables().get("id");

        return "STUDENT".equals(role)
            && studentId != null
            && studentId.toString().equals(requestedId);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(
                    DispatcherType.ERROR
                ).permitAll()

                .requestMatchers(
                    HttpMethod.GET,
                    "/students"
                ).hasAnyRole("ADMIN", "FACULTY")

                .requestMatchers(
                    "/students/me",
                    "/students/me/**"
                ).hasRole("STUDENT")

                .requestMatchers(
                    HttpMethod.GET,
                    "/students/by-email"
                ).hasRole("ADMIN")

                .requestMatchers(
                    HttpMethod.GET,
                    "/students/{id}",
                    "/students/{id}/photo"
                ).access((authentication, context) ->
                    new AuthorizationDecision(
                        canViewStudent(
                            authentication.get(),
                            context
                        )
                    )
                )

                .requestMatchers(
                    "/students",
                    "/students/**"
                ).hasRole("ADMIN")

                .anyRequest().denyAll()
            )

            .oauth2ResourceServer(oauth -> oauth
                .jwt(jwt -> jwt
                    .jwtAuthenticationConverter(
                        jwtConverter()
                    )
                )
            )

            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable);

        return http.build();
    }
}