package dev.ana.rentacar.dto;

import java.util.Set;

import dev.ana.rentacar.entity.AccountRole;
import jakarta.validation.constraints.NotNull;

public record RegisterRequest(
        @NotNull String email,
        @NotNull String password,
        @NotNull String fullName,
        @NotNull Set<AccountRole> roles) {}
