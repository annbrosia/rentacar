package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import dev.ana.rentacar.entity.RentalStatus;

public record RentalDto(
        UUID id,
        CarDisplayDto car,
        LocationDto pickupLocation,
        LocationDto dropoffLocation,
        Instant pickupAt,
        Instant dropoffAt,
        RentalStatus status,
        InsuranceDto insurance,
        BigDecimal totalPrice,
        Instant createdAt,
        InvoiceDto invoice,
        String confirmationNumber) {}
