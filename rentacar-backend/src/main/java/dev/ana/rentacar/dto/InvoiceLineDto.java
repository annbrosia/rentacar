package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.util.UUID;

import dev.ana.rentacar.entity.InvoiceLineCategory;

public record InvoiceLineDto(
        UUID id,
        String description,
        InvoiceLineCategory category,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice) {}
