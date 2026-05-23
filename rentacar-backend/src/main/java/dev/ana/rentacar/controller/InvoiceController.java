package dev.ana.rentacar.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.ana.rentacar.dto.DailyEarningDto;
import dev.ana.rentacar.security.AuthContext;
import dev.ana.rentacar.service.InvoiceService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {
    private final InvoiceService invoiceService;
    private final AuthContext authContext;

    @PreAuthorize("hasRole('VENDOR')")
    @GetMapping("/weekly-earnings")
    public List<DailyEarningDto> getWeeklyEarnings() {
        final var vendorId = authContext.getCurrentAccountId();
        return invoiceService.getWeeklyEarnings(vendorId);
    }

    @PreAuthorize("hasRole('VENDOR')")
    @GetMapping("/total-earnings")
    public String getTotalEarnings() {
        final var vendorId = authContext.getCurrentAccountId();
        return invoiceService.getTotalEarningsByVendor(vendorId).toString();
    }

    @PreAuthorize("hasRole('VENDOR') && @permissions.canAccessCar(#carId)")
    @GetMapping("/total-earnings-by-car/{carId}")
    public String getTotalEarningsByCar(@PathVariable("carId") UUID carId) {
        return invoiceService.getTotalEarningsByCar(carId).toString();
    }
}
