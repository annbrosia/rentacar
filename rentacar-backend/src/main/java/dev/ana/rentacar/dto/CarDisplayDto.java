package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.util.UUID;

import dev.ana.rentacar.entity.FuelType;
import dev.ana.rentacar.entity.Transmission;

public record CarDisplayDto(
        UUID id,
        String make,
        String model,
        int year,
        int seats,
        Transmission transmission,
        FuelType fuelType,
        BigDecimal dailyRentalPrice,
        String imageUrl) {}
