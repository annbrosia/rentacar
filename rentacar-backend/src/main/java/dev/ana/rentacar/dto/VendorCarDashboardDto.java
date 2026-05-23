package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record VendorCarDashboardDto(
        UUID id,
        String make,
        String model,
        String plate,
        BigDecimal dailyRentalPrice,
        boolean isBooked) {}
