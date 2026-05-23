package dev.ana.rentacar.security;

import java.util.UUID;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class AuthContext {

    // SSDF [PW.4]: extract identity from trusted security context, not from client request
    public UUID getCurrentAccountId() {
        final var auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            throw new IllegalStateException("No authenticated account found in security context");
        }

        final var principal = auth.getPrincipal();
        if (principal instanceof AuthenticatedAccount account) {
            return account.id();
        } else {
            throw new IllegalStateException("Unexpected principal type in security context");
        }
    }
}
