package dev.ana.rentacar.service;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.entity.Account;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    // SSDF [PS.2]: Secrets come from environment/secure config, not hardcoded
    @Value("${app.jwt.secret}")
    private String secret;

    // SSDF [PW.9]: Use well-vetted crypto libs & algorithms (HS256, JJWT)
    @Value("${app.jwt.ttl-seconds}")
    private long ttlSeconds;

    public String issueAccessToken(final Account account) {
        // SSDF [PW.11]: Include only necessary claims (minimize data exposure)
        var now = Instant.now();
        return Jwts.builder()
                .subject(account.getId().toString())
                .claim("email", account.getEmail())
                .claim("roles", account.getRoles().stream().map(Enum::name).toList())
                .issuedAt(Date.from(now))
                .expiration(
                        Date.from(now.plusSeconds(ttlSeconds))) // SSDF [PW.1]: Short-lived token
                // SSDF [PS.3]: Cryptographically sign artifacts (JWT) to protect integrity
                .signWith(
                        Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)), Jwts.SIG.HS256)
                .compact();
    }

    public UUID validateAndGetAccountId(final String jwt) {
        // SSDF [PS.3]: Verify signature and expiration before use
        var key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        var claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(jwt).getPayload();
        return UUID.fromString(claims.getSubject());
    }
}
