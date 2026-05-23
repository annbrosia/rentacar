package dev.ana.rentacar.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.ana.rentacar.dto.InsuranceDto;
import dev.ana.rentacar.service.InsuranceService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/insurances")
@RequiredArgsConstructor
public class InsuranceController {
    private final InsuranceService insuranceService;

    @GetMapping
    public List<InsuranceDto> list() {
        return insuranceService.list();
    }
}
