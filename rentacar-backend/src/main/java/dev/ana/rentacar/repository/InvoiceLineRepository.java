package dev.ana.rentacar.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ana.rentacar.entity.InvoiceLine;

public interface InvoiceLineRepository extends JpaRepository<InvoiceLine, UUID> {}
