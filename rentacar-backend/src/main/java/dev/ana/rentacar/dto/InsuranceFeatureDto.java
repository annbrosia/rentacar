package dev.ana.rentacar.dto;

import dev.ana.rentacar.entity.InsuranceFeatureType;

public record InsuranceFeatureDto(
        String featureKey, String label, String value, InsuranceFeatureType type) {}
