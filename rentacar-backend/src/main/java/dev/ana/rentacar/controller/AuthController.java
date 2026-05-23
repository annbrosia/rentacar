package dev.ana.rentacar.controller;

import java.time.Duration;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import dev.ana.rentacar.dto.*;
import dev.ana.rentacar.security.AuthenticatedAccount;
import dev.ana.rentacar.service.AccountService;
import dev.ana.rentacar.service.AuthService;
import dev.ana.rentacar.service.PasswordResetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final AccountService accountService;
    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    @Value("${app.refresh.cookie-name}")
    private String refreshCookieName;

    @PostMapping("/register")
    public ResponseEntity<Void> register(@Valid @RequestBody RegisterRequest request) {
        accountService.register(request);
        // SSDF [PO.4]: Defined acceptance criteria - created if validation passes
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @PostMapping("/login")
    public ResponseEntity<TokenResponse> login(@Valid @RequestBody LoginRequest request) {
        var result = authService.login(request);
        // SSDF [PS.2][PW.4]: dev-only - httpOnly + sameSite=Lax protect token & limit CSRF;
        // secure=true in production
        var cookie =
                ResponseCookie.from(refreshCookieName, result.refreshRaw())
                        .httpOnly(true)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/api/auth")
                        .maxAge(Duration.ofDays(30))
                        .build();

        // SSDF [PW.11]: access token returned in body (short-lived), refresh via cookie
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new TokenResponse(result.accessToken(), 900));
    }

    @PostMapping("/refresh")
    public ResponseEntity<TokenResponse> refresh(@CookieValue(name = "refresh") String refreshRaw) {
        var result = authService.refresh(refreshRaw);
        var cookie =
                ResponseCookie.from(refreshCookieName, result.newRefreshRaw())
                        .httpOnly(true)
                        .sameSite("Lax")
                        .secure(false)
                        .path("/api/auth")
                        .maxAge(Duration.ofDays(30))
                        .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(new TokenResponse(result.accessToken(), 900));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(Authentication authentication) {
        // SSDF [PW.4]: use authenticated principal; do not trust client params
        var authenticatedAccount = (AuthenticatedAccount) authentication.getPrincipal();
        var me = accountService.requireByEmail(authenticatedAccount.email());
        authService.logout(me); // SSDF [PW.1]: Revoke outstanding refresh tokens

        // SSDF [PS.2]: Clear refresh cookie
        var cleared =
                ResponseCookie.from(refreshCookieName, "")
                        .httpOnly(true)
                        .secure(false)
                        .sameSite("Lax")
                        .path("/api/auth")
                        .maxAge(0)
                        .build();
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cleared.toString())
                .build();
    }

    @PostMapping("/forgot")
    public ResponseEntity<Void> forgot(@Valid @RequestBody ForgotPasswordRequest request) {
        // SSDF [PW.4]: Uniform response - prevent account enumeration
        passwordResetService.forgot(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/reset")
    public ResponseEntity<Void> reset(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.reset(request);
        // SSDF [RV.2]: State change logged by service layer
        return ResponseEntity.noContent().build();
    }
}
