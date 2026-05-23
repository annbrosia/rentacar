package dev.ana.rentacar.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.LoginRequest;
import dev.ana.rentacar.dto.LoginResult;
import dev.ana.rentacar.dto.RefreshResult;
import dev.ana.rentacar.entity.Account;
import dev.ana.rentacar.entity.RefreshToken;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.repository.RefreshTokenRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional // SSDF [PW.7]: Atomic updates for token rotation
@RequiredArgsConstructor
public class AuthService {
    private final AccountRepository accountRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final SecureRandom random =
            new SecureRandom(); // SSDF [PW.9]: CSPRNG (Cryptographically Secure Pseudo-Random

    // Number Generator)

    @Value("${app.refresh.ttl-days}")
    private long refreshTtlDays;

    public LoginResult login(final LoginRequest request) {
        // SSDF [PW.4]: Normalize inputs; handle auth errors uniformly
        var account =
                accountRepository
                        .findByEmail(request.email().trim().toLowerCase())
                        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));

        if (!account.isEnabled()
                || !passwordEncoder.matches(request.password(), account.getPasswordHash())) {
            throw new IllegalArgumentException(
                    "Invalid credentials"); // SSDF [PW.4]: Generic error message
        }

        var access = jwtService.issueAccessToken(account); // SSDF [PW.1]: Short-lived access token

        // SSDF [PS.3]: Store only hashed refresh tokens (protect integrity & confidentiality at
        // rest)
        var refreshRaw = generateSecureToken();
        var rt =
                RefreshToken.builder()
                        .account(account)
                        .tokenHash(sha256(refreshRaw))
                        .expiresAt(Instant.now().plus(refreshTtlDays, ChronoUnit.DAYS))
                        .revoked(false)
                        // SSDF [PW.1]: Optional binding to device/browser fingerprint
                        // (context-aware)
                        .fingerprint(Objects.requireNonNullElse(request.fingerprint(), "n/a"))
                        .build();

        refreshTokenRepository.save(rt);
        return new LoginResult(access, refreshRaw);
    }

    public RefreshResult refresh(final String refreshRaw) {
        // SSDF [PW.4]: Validate/lookup hashed token server-side
        var token =
                refreshTokenRepository
                        .findByTokenHashAndRevokedFalse(sha256(refreshRaw))
                        .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token"));

        // SSDF [PW.1]: Enforce expiration
        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Refresh token expired");
        }

        // SSDF [PW.1]: Refresh token rotation (migrates replay)
        token.setRevoked(true);
        var account = token.getAccount();

        var newRaw = generateSecureToken();
        var rotated =
                RefreshToken.builder()
                        .account(account)
                        .tokenHash(sha256(newRaw))
                        .expiresAt(Instant.now().plus(refreshTtlDays, ChronoUnit.DAYS))
                        .revoked(false)
                        .fingerprint(token.getFingerprint())
                        .build();
        refreshTokenRepository.save(rotated);

        // SSDF [PW.1]: Issue new short-lived access token
        return new RefreshResult(jwtService.issueAccessToken(account), newRaw);
    }

    public void logout(final Account account) {
        // SSDF [PW.1]: Revoke all outstanding refresh tokens on logout
        refreshTokenRepository.revokeAllByAccount(account);
    }

    private String generateSecureToken() {
        byte[] b = new byte[32];
        random.nextBytes(b);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(b);
    }

    private String sha256(final String raw) {
        // SSDF [PW.9]: Hash tokens using SHA-256 before storing
        try {
            var md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(raw.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalArgumentException(ex);
        }
    }
}
