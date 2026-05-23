package dev.ana.rentacar.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record CarDeletionImpactDto(
        boolean needsReplacement,
        long affectedBookings,
        List<BookingWindowDto> affectedWindows,
        List<CandidateCarDto> candidates) {
    public record CandidateCarDto(UUID id, String make, String model) {}

    public record BookingWindowDto(Instant pickupAt, Instant dropoffAt) {}
}
