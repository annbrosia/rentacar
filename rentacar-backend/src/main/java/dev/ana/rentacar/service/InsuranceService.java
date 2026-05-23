package dev.ana.rentacar.service;

import java.util.List;

import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.InsuranceDto;
import dev.ana.rentacar.mapper.ApiMapper;
import dev.ana.rentacar.repository.InsuranceRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class InsuranceService {
    private final InsuranceRepository insuranceRepository;
    private final ApiMapper mapper;

    public List<InsuranceDto> list() {
        return insuranceRepository.findAll().stream().map(mapper::toInsuranceDto).toList();
    }
}
