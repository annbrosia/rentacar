package dev.ana.rentacar.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.RegisterRequest;
import dev.ana.rentacar.entity.Account;
import dev.ana.rentacar.exception.ValidationException;
import dev.ana.rentacar.repository.AccountRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@Transactional // SSDF [PW.7]: Use transactions to keep data consistent (atomicity)
@RequiredArgsConstructor
public class AccountService {
    private static final String STRONG_PWD_REGEX =
            "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&._-])[A-Za-z\\d@$!%*?&._-]{8,}$";

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    public void register(final RegisterRequest request) {
        // SSDF [PW.4]: Validate and normalize inputs before processing
        var email = request.email().trim().toLowerCase();

        // SSDF [PW.5]: Enforce uniqueness/invariants at application level
        if (accountRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email already in use");
        }

        validateStrongPassword(request.password());

        var account =
                Account.builder()
                        .email(email)
                        // SSDF [PW.9]: Hash passwords with strong algorithm (BCrypt)
                        .passwordHash(passwordEncoder.encode(request.password()))
                        .roles(request.roles())
                        .fullName(request.fullName().trim())
                        .enabled(true)
                        .build();

        accountRepository.save(account);
    }

    public Account requireByEmail(final String email) {
        return accountRepository
                .findByEmail(email)
                .orElseThrow(
                        () ->
                                new IllegalArgumentException(
                                        "Account not found")); // SSDF [PW.4]: Controlled error
    }

    private void validateStrongPassword(final String rawPassword) {
        if (!rawPassword.matches(STRONG_PWD_REGEX)) {
            throw new ValidationException(
                    "password",
                    "Password must be at least 8 chars and contain upper, lower, digit and special"
                            + " character.");
        }
    }
}
