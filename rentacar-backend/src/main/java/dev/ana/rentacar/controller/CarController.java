package dev.ana.rentacar.controller;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import dev.ana.rentacar.dto.*;
import dev.ana.rentacar.security.AuthContext;
import dev.ana.rentacar.service.CarService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/cars")
@RequiredArgsConstructor
public class CarController {
    private final CarService carService;
    private final AuthContext authContext;

    @GetMapping("/available")
    public List<CarDisplayDto> available(
            @RequestParam UUID pickupLocationId,
            @RequestParam Instant pickupAt,
            @RequestParam Instant dropoffAt) {
        return carService.listAvailableCars(pickupLocationId, pickupAt, dropoffAt);
    }

    @PreAuthorize("hasRole('VENDOR')")
    @GetMapping("/vendor")
    public Page<CarDto> listByVendor(Pageable pageable) {
        final var vendorId = authContext.getCurrentAccountId();
        return carService.listByVendor(vendorId, pageable);
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canAccessCar(#id)")
    @GetMapping("/{id}")
    public CarDto getCarById(@PathVariable("id") UUID id) {
        return carService.getCarById(id);
    }

    @PreAuthorize("hasRole('VENDOR')")
    @GetMapping("/vendor/dashboard")
    public List<VendorCarDashboardDto> listVendorDashboard() {
        final var vendorId = authContext.getCurrentAccountId();
        return carService.listVendorDashboardCars(vendorId);
    }

    @PreAuthorize("hasRole('VENDOR')")
    @GetMapping("/vendor/dashboard/top-booked")
    public List<VendorCarTopBookedDto> listTopBookedCars() {
        final var vendorId = authContext.getCurrentAccountId();
        return carService.listVendorTopBookedCars(vendorId);
    }

    @PreAuthorize("hasRole('VENDOR')")
    @PostMapping
    public CarDto create(@Valid @RequestBody CreateCarRequest request) {
        final var vendorId = authContext.getCurrentAccountId();
        return carService.create(vendorId, request);
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canAccessCar(#id)")
    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable("id") UUID id, @RequestBody(required = false) DeleteCarRequest request) {
        carService.delete(id, request);
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canAccessCar(#id)")
    @GetMapping("/{id}/check-deletion-impact")
    public CarDeletionImpactDto checkDeletionImpact(@PathVariable("id") UUID id) {
        return carService.checkDeletionImpact(id);
    }
}
