package dev.ana.rentacar.dto;

import java.util.UUID;

public record DeleteCarRequest(String reason, UUID replacementCarId) {}
