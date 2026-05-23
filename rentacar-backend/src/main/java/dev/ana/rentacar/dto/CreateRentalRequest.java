package dev.ana.rentacar.dto;

import java.time.Instant;
import java.util.UUID;

import jakarta.validation.constraints.NotNull;

public record CreateRentalRequest(
        @NotNull UUID pickupLocationId,
        @NotNull UUID dropoffLocationId,
        @NotNull UUID carId,
        @NotNull Instant pickupAt,
        @NotNull Instant dropoffAt,
        @NotNull UUID insuranceId) {}
