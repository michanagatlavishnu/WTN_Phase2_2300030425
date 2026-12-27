package com.capstone.authservice.security;

import java.time.Instant;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import com.capstone.authservice.model.User;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;

    @Value("${jwt.expiration}")
    private long expiration;

    public JwtService(JwtEncoder jwtEncoder) {
        this.jwtEncoder = jwtEncoder;
    }

    public String generateToken(User user) {

        Instant now = Instant.now();

        JwtClaimsSet.Builder claims =
            JwtClaimsSet.builder()
                .issuer("capstone-auth-service")
                .subject(user.getUsername())
                .issuedAt(now)
                .expiresAt(now.plusMillis(expiration))
                .claim("role", user.getRole().name());

        if (user.getStudentId() != null) {

            claims.claim(
                "studentId",
                user.getStudentId()
            );
        }

        JwsHeader header = JwsHeader
            .with(MacAlgorithm.HS256)
            .build();

        return jwtEncoder.encode(
            JwtEncoderParameters.from(
                header,
                claims.build()
            )
        ).getTokenValue();
    }
}