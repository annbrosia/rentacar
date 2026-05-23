package dev.ana.rentacar.repository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import dev.ana.rentacar.dto.DailyEarningDto;
import dev.ana.rentacar.entity.*;

public interface InvoiceRepository extends JpaRepository<Invoice, UUID> {

    @Query("select count(i) from Invoice i where year(i.issueDate) = :year")
    long countByYear(int year);

    @Query(
            """
      select sum(inv.total)
      from Invoice inv
          where inv.rental.car.vendor = :vendor and inv.status = 'ISSUED'
    """)
    BigDecimal findTotalEarningsByVendor(@Param("vendor") Account vendor);

    @Query(
            """
      select sum(inv.total)
      from Invoice inv
          where inv.rental.car = :car and inv.status = 'ISSUED'
    """)
    BigDecimal findTotalEarningsByCar(@Param("car") Car car);

    @Query(
            """
      select new dev.ana.rentacar.dto.DailyEarningDto(
          cast(i.issueDate as LocalDate),
          sum(i.total)
      )
      from Invoice i where i.rental.car.vendor = :vendor and i.status = 'ISSUED' and i.issueDate >= :weekStart
      group by cast(i.issueDate as LocalDate)
      order by cast(i.issueDate as LocalDate)
    """)
    List<DailyEarningDto> findWeeklyEarningsByVendor(
            @Param("vendor") Account vendor, @Param("weekStart") Instant weekStart);

    Optional<Invoice> findByRental(Rental rental);

    @Modifying
    @Query("DELETE FROM Invoice i WHERE i.rental = :rental AND i.status != :status")
    void deleteByRentalAndStatusNot(
            @Param("rental") Rental rental, @Param("status") InvoiceStatus status);
}
