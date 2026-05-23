package dev.ana.rentacar.service;

import static dev.ana.rentacar.util.TimeUtil.todayUtc;
import static dev.ana.rentacar.util.TimeUtil.weekStartUtc;

import java.math.BigDecimal;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.DailyEarningDto;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.repository.CarRepository;
import dev.ana.rentacar.repository.InvoiceRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class InvoiceService {
    private final InvoiceRepository invoiceRepository;
    private final AccountRepository accountRepository;
    private final CarRepository carRepository;

    public List<DailyEarningDto> getWeeklyEarnings(final UUID vendorId) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));
        final var weekStartInstant = weekStartUtc();
        final var today = todayUtc();
        final var startDate = today.minusDays(6);

        final var raw = invoiceRepository.findWeeklyEarningsByVendor(vendor, weekStartInstant);
        final var byDay =
                raw.stream()
                        .collect(
                                Collectors.toMap(
                                        DailyEarningDto::getDay, DailyEarningDto::getTotal));

        var complete = new ArrayList<DailyEarningDto>();
        for (int i = 0; i <= ChronoUnit.DAYS.between(startDate, today); i++) {
            final var day = startDate.plusDays(i);
            final var total = byDay.getOrDefault(day, BigDecimal.ZERO);
            complete.add(new DailyEarningDto(day, total));
        }

        return complete;
    }

    public BigDecimal getTotalEarningsByVendor(final UUID vendorId) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));
        return invoiceRepository.findTotalEarningsByVendor(vendor);
    }

    public BigDecimal getTotalEarningsByCar(final UUID carId) {
        final var car =
                carRepository
                        .findById(carId)
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));
        final var carEarning = invoiceRepository.findTotalEarningsByCar(car);
        if (carEarning == null) {
            return BigDecimal.ZERO;
        }
        return carEarning;
    }
}
