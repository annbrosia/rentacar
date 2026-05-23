package dev.ana.rentacar.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.ana.rentacar.dto.MeResponse;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.security.AuthenticatedAccount;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class MeController {
    private final AccountRepository accountRepository;

    @GetMapping
    public MeResponse me(Authentication authentication) {
        // SSDF [PW.4]: derive identity from SecurityContext, not from user input
        var authenticatedAccount = (AuthenticatedAccount) authentication.getPrincipal();
        var account = accountRepository.findByEmail(authenticatedAccount.email()).orElseThrow();
        return new MeResponse(
                account.getId(), account.getEmail(), account.getFullName(), account.getRoles());
    }
}
