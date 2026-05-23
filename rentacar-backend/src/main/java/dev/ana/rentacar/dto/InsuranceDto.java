package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import dev.ana.rentacar.entity.InsurancePlan;

public record InsuranceDto(
        UUID id,
        String name,
        InsurancePlan plan,
        BigDecimal pricePerDay,
        List<InsuranceFeatureDto> features) {}
