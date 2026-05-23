package dev.ana.rentacar.dto;

public record TokenResponse(String accessToken, long expiresInSeconds) {}
