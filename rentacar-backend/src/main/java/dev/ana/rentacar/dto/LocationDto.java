package dev.ana.rentacar.dto;

import java.util.UUID;

public record LocationDto(UUID id, String name, String city, String addressLine) {}
