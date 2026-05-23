package dev.ana.rentacar.dto;

import java.util.Set;
import java.util.UUID;

import dev.ana.rentacar.entity.AccountRole;

public record MeResponse(UUID id, String email, String fullName, Set<AccountRole> roles) {}
