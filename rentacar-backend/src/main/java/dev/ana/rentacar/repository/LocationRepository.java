package dev.ana.rentacar.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ana.rentacar.entity.Location;

public interface LocationRepository extends JpaRepository<Location, UUID> {
    List<Location> findByActiveTrueOrderByCityAscNameAsc();

    Optional<Location> findByName(String name);
}
