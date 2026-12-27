package com.capstone.apigateway.config;

import java.util.Base64;
import java.util.List;

import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.context.NoOpServerSecurityContextRepository;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import reactor.core.publisher.Mono;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration config = new CorsConfiguration();

        config.setAllowedOrigins(List.of(
                "http://localhost:4200",
                "http://localhost:4201"
        ));

        config.setAllowedMethods(List.of(
                "GET", "POST", "PUT",
                "DELETE", "OPTIONS"
        ));

        config.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type",
                "Accept"
        ));

        config.setAllowCredentials(false);
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", config);

        return source;
    }

    @Bean
    public ReactiveJwtDecoder jwtDecoder(
            @Value("${jwt.secret}") String secret) {

        byte[] keyBytes = Base64.getDecoder().decode(secret);

        SecretKeySpec key =
                new SecretKeySpec(keyBytes, "HmacSHA256");

        NimbusReactiveJwtDecoder decoder =
                NimbusReactiveJwtDecoder
                        .withSecretKey(key)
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
    public SecurityWebFilterChain securityWebFilterChain(
            ServerHttpSecurity http) {

        return http

                .csrf(csrf -> csrf.disable())

                .cors(cors -> cors.disable())
                
                

                .httpBasic(basic -> basic.disable())

                .formLogin(form -> form.disable())

                .securityContextRepository(
                        NoOpServerSecurityContextRepository
                                .getInstance()
                )

                .authorizeExchange(auth -> auth

                        .pathMatchers(HttpMethod.OPTIONS, "/**")
                        .permitAll()

                        .pathMatchers(
                                HttpMethod.POST,
                                "/api/auth/login"
                        ).permitAll()

                        .pathMatchers("/actuator/health")
                        .permitAll()

                        .pathMatchers(
                                HttpMethod.GET,
                                "/api/students/{id}"
                        ).hasAnyRole(
                                "ADMIN", "FACULTY", "STUDENT"
                        )

                        .pathMatchers(
                                HttpMethod.GET,
                                "/api/marks/student/{studentId}"
                        ).hasAnyRole(
                                "ADMIN", "FACULTY", "STUDENT"
                        )

                        .pathMatchers(
                                HttpMethod.GET,
                                "/api/students",
                                "/api/students/**"
                        ).hasAnyRole("ADMIN", "FACULTY")

                        .pathMatchers(
                                "/api/students",
                                "/api/students/**"
                        ).hasRole("ADMIN")

                        .pathMatchers(
                                HttpMethod.GET,
                                "/api/courses",
                                "/api/courses/**"
                        ).hasAnyRole(
                                "ADMIN", "FACULTY", "STUDENT"
                        )

                        .pathMatchers(
                                "/api/courses",
                                "/api/courses/**"
                        ).hasRole("ADMIN")

                        .pathMatchers(
                                "/api/marks",
                                "/api/marks/**"
                        ).hasAnyRole("ADMIN", "FACULTY")

                        .anyExchange().denyAll()
                )

                .oauth2ResourceServer(oauth -> oauth
                        .jwt(jwt -> jwt
                                .jwtAuthenticationConverter(token -> {

                                    String role =
                                            token.getClaimAsString("role");

                                    var authorities = role == null
                                            ? List.<SimpleGrantedAuthority>of()
                                            : List.of(
                                                new SimpleGrantedAuthority(
                                                        "ROLE_" + role
                                                )
                                            );

                                    return Mono.just(
                                            new JwtAuthenticationToken(
                                                    token,
                                                    authorities
                                            )
                                    );
                                })
                        )
                )

                .build();
    }
}