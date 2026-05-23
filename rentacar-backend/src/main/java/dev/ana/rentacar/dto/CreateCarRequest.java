package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.util.UUID;

import dev.ana.rentacar.entity.FuelType;
import dev.ana.rentacar.entity.Transmission;
import jakarta.validation.constraints.NotNull;

public record CreateCarRequest(
        @NotNull String vin,
        @NotNull String plate,
        @NotNull String make,
        @NotNull String model,
        @NotNull int year,
        @NotNull int seats,
        @NotNull Transmission transmission,
        @NotNull FuelType fuelType,
        @NotNull BigDecimal dailyRentalPrice,
        @NotNull UUID currentLocationId,
        @NotNull String imageUrl) {}
