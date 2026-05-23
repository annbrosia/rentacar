package dev.ana.rentacar.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

import dev.ana.rentacar.entity.InvoiceStatus;

public record InvoiceDto(
        UUID id,
        String number,
        Instant issueDate,
        Instant dueDate,
        BigDecimal subtotal,
        BigDecimal taxAmount,
        BigDecimal total,
        String currency,
        InvoiceStatus status,
        Instant createdAt,
        List<InvoiceLineDto> lines) {}
