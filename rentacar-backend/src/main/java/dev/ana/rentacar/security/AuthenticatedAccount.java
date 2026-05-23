package dev.ana.rentacar.security;

import java.util.UUID;

public record AuthenticatedAccount(UUID id, String email) {}
