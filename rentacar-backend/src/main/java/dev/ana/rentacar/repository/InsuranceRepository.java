package dev.ana.rentacar.repository;

import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ana.rentacar.entity.Insurance;

public interface InsuranceRepository extends JpaRepository<Insurance, UUID> {
    Optional<Insurance> findByName(String name);
}
