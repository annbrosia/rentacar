package dev.ana.rentacar.controller;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import dev.ana.rentacar.dto.CreateRentalRequest;
import dev.ana.rentacar.dto.RentalDto;
import dev.ana.rentacar.security.AuthContext;
import dev.ana.rentacar.service.RentalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/rentals")
@RequiredArgsConstructor
public class RentalController {
    private final RentalService rentalService;
    private final AuthContext authContext;

    @PostMapping
    public RentalDto create(@Valid @RequestBody CreateRentalRequest request) {
        final var accountId = authContext.getCurrentAccountId();
        return rentalService.create(request, accountId);
    }

    @GetMapping
    public Page<RentalDto> list(Pageable pageable) {
        final var accountId = authContext.getCurrentAccountId();
        return rentalService.listByClient(accountId, pageable);
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canAccessCar(#carId)")
    @GetMapping("/cars/{id}")
    public Page<RentalDto> listByCar(@PathVariable("id") UUID carId, Pageable pageable) {
        return rentalService.listByCar(carId, pageable);
    }

    @PreAuthorize("hasRole('CLIENT') && @permissions.canAccessRental(#id)")
    @PostMapping("/{id}/client/cancel")
    public void cancelByClient(@PathVariable("id") UUID id) {
        rentalService.cancelByClient(id);
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canVendorAccessRental(#id)")
    @PostMapping("/{id}/vendor/cancel")
    public void cancelByVendor(@PathVariable("id") UUID id) {
        rentalService.cancelByVendor(id);
    }
}
