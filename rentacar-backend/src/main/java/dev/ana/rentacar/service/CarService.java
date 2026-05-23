package dev.ana.rentacar.service;

import static dev.ana.rentacar.util.TimeUtil.todayWindowUtc;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.*;
import dev.ana.rentacar.entity.Car;
import dev.ana.rentacar.entity.CarStatus;
import dev.ana.rentacar.entity.RentalStatus;
import dev.ana.rentacar.exception.ValidationException;
import dev.ana.rentacar.mail.MailService;
import dev.ana.rentacar.mapper.ApiMapper;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.repository.CarRepository;
import dev.ana.rentacar.repository.LocationRepository;
import dev.ana.rentacar.repository.RentalRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class CarService {
    private static final List<RentalStatus> FUTURE_ACTIVE = List.of(RentalStatus.CONFIRMED);

    private final CarRepository carRepository;
    private final LocationRepository locationRepository;
    private final AccountRepository accountRepository;
    private final ApiMapper mapper;
    private final RentalRepository rentalRepository;
    private final MailService mailService;

    public List<CarDisplayDto> listAvailableCars(
            final UUID pickupLocationId, final Instant pickupAt, final Instant dropoffAt) {
        if (pickupAt == null || dropoffAt == null || !pickupAt.isBefore(dropoffAt)) {
            throw new IllegalArgumentException("Invalid pickup or dropoff time");
        }

        if (pickupAt.isBefore(Instant.now())) {
            throw new IllegalArgumentException("Pickup time must be in the future");
        }

        if (pickupAt.plusSeconds(3600).isAfter(dropoffAt)) {
            throw new IllegalArgumentException("Minimum rental duration is 1 hour");
        }

        if (dropoffAt.isAfter(pickupAt.plusSeconds(86400 * 30))) {
            throw new IllegalArgumentException("Maximum rental duration is 30 days");
        }

        final var location =
                locationRepository
                        .findById(pickupLocationId)
                        .orElseThrow(
                                () -> new IllegalArgumentException("Invalid pickup location ID"));
        final var cars = carRepository.findAvailableCars(location, pickupAt, dropoffAt);

        return cars.stream().map(mapper::toCarDisplayDto).toList();
    }

    public Page<CarDto> listByVendor(final UUID vendorId, final Pageable pageable) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));

        final var cars = carRepository.findAllByVendor(vendor, pageable);
        return cars.map(mapper::toCarDto);
    }

    public CarDto getCarById(final UUID id) {
        final var car =
                carRepository
                        .findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));
        return mapper.toCarDto(car);
    }

    public List<VendorCarDashboardDto> listVendorDashboardCars(final UUID vendorId) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));

        final var cars = carRepository.findTop5ByVendorOrderByCreatedAtDesc(vendor);
        final var window = todayWindowUtc();

        return cars.stream()
                .map(
                        car -> {
                            final var isBooked =
                                    carRepository.isCarBookedDuringDay(
                                            car, window.start(), window.end());
                            return mapper.toVendorCarDashboardDto(car, isBooked);
                        })
                .toList();
    }

    public List<VendorCarTopBookedDto> listVendorTopBookedCars(final UUID vendorId) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));

        return carRepository.findTopCarsByRentalCount(vendor);
    }

    public CarDto create(final UUID vendorId, final CreateCarRequest request) {
        final var vendor =
                accountRepository
                        .findById(vendorId)
                        .orElseThrow(() -> new IllegalArgumentException("Vendor not found"));
        final var currentLocation =
                locationRepository
                        .findById(request.currentLocationId())
                        .orElseThrow(
                                () -> new IllegalArgumentException("Current location not found"));

        if (request.year() < 1980 || request.year() > 2100) {
            throw new IllegalArgumentException("Year must be between 1980 and 2100");
        }

        if (request.seats() < 2 || request.seats() > 5) {
            throw new IllegalArgumentException("Seats must be between 2 and 5");
        }
        if (!currentLocation.isActive()) {
            throw new IllegalArgumentException("Current location is not active");
        }
        if (!vendor.isEnabled()) {
            throw new IllegalArgumentException("Vendor account is disabled");
        }

        // SSDF [RV.1]: Fail fast on uniqueness to avoid partial work
        if (carRepository.existsByVinIgnoreCase(request.vin())) {
            throw new ValidationException("vin", "A car with this VIN already exists");
        }
        if (carRepository.existsByPlateIgnoreCase(request.plate())) {
            throw new ValidationException("plate", "A car with this license plate already exists");
        }

        final var car =
                Car.builder()
                        .vin(request.vin())
                        .plate(request.plate())
                        .make(request.make())
                        .model(request.model())
                        .year(request.year())
                        .seats(request.seats())
                        .transmission(request.transmission())
                        .fuelType(request.fuelType())
                        .dailyRentalPrice(request.dailyRentalPrice())
                        .status(CarStatus.AVAILABLE)
                        .vendor(vendor)
                        .currentLocation(currentLocation)
                        .imageUrl(request.imageUrl())
                        .build();
        return mapper.toCarDto(carRepository.save(car));
    }

    public void delete(final UUID id, final DeleteCarRequest request) {
        final var car =
                carRepository
                        .findById(id)
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));

        car.setStatus(CarStatus.MAINTENANCE);
        carRepository.save(car);

        final var now = Instant.now();
        final var hasFuture =
                rentalRepository.existsByCarAndStatusInAndPickupAtAfter(car, FUTURE_ACTIVE, now);

        if (!hasFuture) {
            return;
        }

        if (request == null
                || request.replacementCarId() == null
                || request.reason() == null
                || request.reason().isBlank()) {
            // SSDF [PW.1]: explicit vendor justification + replacement required if customers
            // affected
            throw new IllegalArgumentException(
                    "Replacement car and reason are required due to active future bookings.");
        }

        final var replacement =
                carRepository
                        .findById(request.replacementCarId())
                        .orElseThrow(
                                () -> new IllegalArgumentException("Replacement car not found"));

        if (!replacement.getVendor().getId().equals(car.getVendor().getId())) {
            throw new IllegalArgumentException("Replacement must belong to the same vendor");
        }
        if (replacement.getStatus() != CarStatus.AVAILABLE) {
            throw new IllegalArgumentException("Replacement car must be available");
        }

        final var affected =
                rentalRepository.findByCarAndStatusInAndPickupAtAfter(car, FUTURE_ACTIVE, now);
        for (var r : affected) {
            r.setCar(replacement);
            mailService.sendCarReassignmentEmail(
                    r.getClient().getEmail(),
                    r.getClient().getFullName(),
                    r.getConfirmationNumber(),
                    replacement.getMake() + " " + replacement.getModel(),
                    request.reason());
        }
        rentalRepository.saveAll(affected);
    }

    public CarDeletionImpactDto checkDeletionImpact(final UUID carId) {
        final var car =
                carRepository
                        .findById(carId)
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));

        final var now = Instant.now();
        final var future =
                rentalRepository.findByCarAndStatusInAndPickupAtAfter(car, FUTURE_ACTIVE, now);
        final var needsReplacement = !future.isEmpty();

        if (!needsReplacement) {
            return new CarDeletionImpactDto(false, 0, List.of(), List.of());
        }

        final var windows =
                future.stream()
                        .map(
                                r ->
                                        new CarDeletionImpactDto.BookingWindowDto(
                                                r.getPickupAt(), r.getDropoffAt()))
                        .toList();
        final var availableCars =
                carRepository.findByVendorAndStatus(car.getVendor(), CarStatus.AVAILABLE);
        final var candidates =
                availableCars.stream()
                        .filter(c -> !c.getId().equals(car.getId()))
                        .filter(c -> isFreeForAllWindows(c, windows))
                        .map(
                                c ->
                                        new CarDeletionImpactDto.CandidateCarDto(
                                                c.getId(), c.getMake(), c.getModel()))
                        .toList();

        return new CarDeletionImpactDto(true, future.size(), windows, candidates);
    }

    private boolean isFreeForAllWindows(
            final Car candidate, final List<CarDeletionImpactDto.BookingWindowDto> windows) {
        for (var w : windows) {
            final var overlap =
                    rentalRepository.hasOverlap(
                            candidate, FUTURE_ACTIVE, w.pickupAt(), w.dropoffAt());
            if (overlap) return false;
        }
        return true;
    }
}
