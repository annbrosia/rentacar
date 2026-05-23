package dev.ana.rentacar.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableMethodSecurity // SSDF [PO.2]: Define/Enforce security responsibilities & policy at code
// level
public class SecurityConfig {

    @Bean
    PasswordEncoder passwordEncoder() {
        // SSDF [PW.9]: Use strong hashing for credentials (BCrypt/Argon2)
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecurityFilterChain filterChain(final HttpSecurity http, final JwtAuthFilter jwt)
            throws Exception {
        http
                // SSDF [PW.8]: Disable CSRF for stateless API
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                // SSDF [PW.1]: Stateless sessions reduce attack surface & session fixation issues
                .sessionManagement(sm ->
                    sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(
                        auth ->
                                auth
                                        // SSDF [PO.3]: Explicit allowlist for unauthenticated
                                        // endpoints (principle of least privilege)
                                        .requestMatchers("/api/auth/**", "/actuator/health")
                                        .permitAll()
                                        .anyRequest()
                                        .authenticated())
                // SSDF [PW.1]: Use JWT filter before auth to enforce token validation
                .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class)
                .httpBasic(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable);
        return http.build();
    }
}
