package dev.ana.rentacar.repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import dev.ana.rentacar.dto.VendorCarTopBookedDto;
import dev.ana.rentacar.entity.Account;
import dev.ana.rentacar.entity.Car;
import dev.ana.rentacar.entity.CarStatus;
import dev.ana.rentacar.entity.Location;

public interface CarRepository extends JpaRepository<Car, UUID> {
    Optional<Car> findByVin(String vin);

    @Query(
            """
      select c from Car c where c.currentLocation = :pickupLocation
          and c.status = 'AVAILABLE'
          and c.id not in (
              select r.car.id from Rental r where r.status in ('CONFIRMED', 'PICKED_UP')
                  and (
                      (:pickupAt between r.pickupAt and r.dropoffAt)
                      or (:dropoffAt between r.pickupAt and r.dropoffAt)
                      or (r.pickupAt between :pickupAt and :dropoffAt)
                  )
              )
      order by c.make, c.model
    """)
    List<Car> findAvailableCars(
            @Param("pickupLocation") Location pickupLocation,
            @Param("pickupAt") Instant pickupAt,
            @Param("dropoffAt") Instant dropoffAt);

    @Query(
            """
      select case when count(r) = 0 then true else false end
      from Rental r
      where r.car = :car
          and r.status in ('CONFIRMED', 'PICKED_UP')
          and (
              (:pickupAt between r.pickupAt and r.dropoffAt)
              or (:dropoffAt between r.pickupAt and r.dropoffAt)
              or (r.pickupAt between :pickupAt and :dropoffAt)
          )
    """)
    boolean isCarAvailableForPeriod(
            @Param("car") Car car,
            @Param("pickupAt") Instant pickupAt,
            @Param("dropoffAt") Instant dropoffAt);

    Page<Car> findAllByVendor(Account vendor, Pageable pageable);

    @Query(
            """
      select case when count(r) > 0 then true else false end
      from Rental r
      where r.car = :car
          and r.status in ('CONFIRMED', 'PICKED_UP')
          and r.pickupAt < :dayEnd
          and r.dropoffAt > :dayStart
    """)
    boolean isCarBookedDuringDay(
            @Param("car") Car car,
            @Param("dayStart") Instant dayStart,
            @Param("dayEnd") Instant dayEnd);

    List<Car> findTop5ByVendorOrderByCreatedAtDesc(Account vendor);

    @Query(
            """
      select new dev.ana.rentacar.dto.VendorCarTopBookedDto(
          r.car.id,
          r.car.make,
          r.car.model,
          r.car.plate,
          count(r.id)
      ) from Rental r where r.car.vendor = :vendor group by r.car.id, r.car.make, r.car.model, r.car.plate
          order by count(r.id) desc
    """)
    List<VendorCarTopBookedDto> findTopCarsByRentalCount(@Param("vendor") Account vendor);

    List<Car> findByVendorAndStatus(Account vendor, CarStatus status);

    boolean existsByVinIgnoreCase(String vin);

    boolean existsByPlateIgnoreCase(String plate);
}
