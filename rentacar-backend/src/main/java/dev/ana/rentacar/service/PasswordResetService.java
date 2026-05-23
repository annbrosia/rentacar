package dev.ana.rentacar.service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.ForgotPasswordRequest;
import dev.ana.rentacar.dto.ResetPasswordRequest;
import dev.ana.rentacar.entity.PasswordResetToken;
import dev.ana.rentacar.mail.MailService;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.repository.PasswordResetTokenRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional // SSDF [PW.7]: Ensure token creation/use is atomic
@RequiredArgsConstructor
public class PasswordResetService {
    private final AccountRepository accountRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final MailService mailService;
    private final SecureRandom random =
            new SecureRandom(); // SSDF [PW.9]: CSPRNG for secure token generation

    @Value("${app.reset.ttl-minutes}")
    private long ttlMinutes;

    @Value("${app.reset.base-url}")
    private String resetBaseUrl;

    public void forgot(final ForgotPasswordRequest request) {
        var accountOpt = accountRepository.findByEmail(request.email().trim().toLowerCase());

        // SSDF [PW.4]: Prevent account enumeration - always return 200; act only if exists
        if (accountOpt.isEmpty()) {
            return;
        }

        // SSDF [PS.3]: Store only hashed reset tokens; token is single-use
        var raw = generateSecureToken();
        var pr =
                PasswordResetToken.builder()
                        .account(accountOpt.get())
                        .tokenHash(sha256(raw))
                        .expiresAt(
                                Instant.now()
                                        .plus(
                                                ttlMinutes,
                                                ChronoUnit
                                                        .MINUTES)) // SSDF [PW.1]: Short-lived reset
                        // tokens
                        .used(false)
                        .build();
        passwordResetTokenRepository.save(pr);

        var link =
                resetBaseUrl
                        + "/reset-password?token="
                        + URLEncoder.encode(raw, StandardCharsets.UTF_8);
        // SSDF [PO.5]: Use controlled communication channels to send reset link
        mailService.sendPasswordResetEmail(
                accountOpt.get().getEmail(), accountOpt.get().getFullName(), link);
    }

    public void reset(final ResetPasswordRequest request) {
        // SSDF [PW.4]: Validate token and state
        var token =
                passwordResetTokenRepository
                        .findByTokenHashAndUsedFalse(sha256(request.token()))
                        .orElseThrow(() -> new IllegalArgumentException("Invalid reset token"));

        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException(
                    "Reset token has expired"); // SSDF [PW.1]: Enforce TTL
        }

        var account = token.getAccount();
        // SSDF [PW.9]: Strongly hash new password
        account.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        accountRepository.save(account);

        // SSDF [PW.1]: Mark token as used (one-time use)
        token.setUsed(true);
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
