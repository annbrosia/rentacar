package dev.ana.rentacar.dto;

public record ResetPasswordRequest(String token, String newPassword) {}
