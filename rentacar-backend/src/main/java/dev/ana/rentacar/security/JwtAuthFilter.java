package dev.ana.rentacar.security;

import java.io.IOException;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final AccountRepository accountRepository;

    @Override
    protected void doFilterInternal(
            final HttpServletRequest request,
            final HttpServletResponse response,
            final FilterChain filterChain)
            throws ServletException, IOException {
        var hdr = request.getHeader(HttpHeaders.AUTHORIZATION);

        // SSDF [PW.4]: Validate inputs (header presence/format) before processing
        if (hdr != null && hdr.startsWith("Bearer ")) {
            var token = hdr.substring(7);
            try {
                var id =
                        jwt.validateAndGetAccountId(
                                token); // SSDF [PS.3]: signature & exp verification
                var account = accountRepository.findById(id).orElse(null);
                if (account != null && account.isEnabled()) {
                    // SSDF [PO.3]: Map roles to authorities with clear naming (ROLE_*)
                    var authorities =
                            account.getRoles().stream()
                                    .map(role -> new SimpleGrantedAuthority("ROLE_"
                                        + role.name()))
                                    .toList();
                    var principal = new AuthenticatedAccount(account.getId(), account.getEmail());

                    // SSDF [PW.1]: Limit principal to non-sensitive identifier (email), not entire
                    // entity
                    var auth =
                            new UsernamePasswordAuthenticationToken(principal, null,
                                authorities);
                    SecurityContextHolder.getContext().setAuthentication(auth);
                }
            } catch (Exception ex) {
                // SSDF [RV.1]: Log security-relevant failures (at info/warn, avoid sensitive data)
                log.warn("JWT validation failed: {}", ex.getMessage());
            }
        }
        filterChain.doFilter(request, response);
    }
}
