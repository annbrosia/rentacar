package dev.ana.rentacar.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import dev.ana.rentacar.entity.Account;
import dev.ana.rentacar.entity.Car;
import dev.ana.rentacar.entity.Rental;
import dev.ana.rentacar.entity.RentalStatus;

public interface RentalRepository extends JpaRepository<Rental, UUID> {

    Page<Rental> findAllByClient(Account client, Pageable pageable);

    Page<Rental> findAllByCar(Car car, Pageable pageable);

    boolean existsByCarAndStatusInAndPickupAtAfter(
            Car car, List<RentalStatus> statuses, Instant after);

    List<Rental> findByCarAndStatusInAndPickupAtAfter(
            Car car, List<RentalStatus> statuses, Instant after);

    @Query(
            """
        select (count(r) > 0) from Rental r
        where r.car = :car and r.status in :statuses
            and r.pickupAt < :end and r.dropoffAt > :start
    """)
    boolean hasOverlap(
            @Param("car") Car car,
            @Param("statuses") Collection<RentalStatus> statuses,
            @Param("start") Instant start,
            @Param("end") Instant end);

    @Query(
            """
        select r from Rental r
        join fetch r.car c
        join fetch c.vendor v
        where r.id = :id
    """)
    Optional<Rental> findWithVendorById(@Param("id") UUID id);

    @Query(
            """
        select r from Rental r
        join fetch r.client c
        where r.id = :id
    """)
    Optional<Rental> findWithClientById(@Param("id") UUID id);
}
