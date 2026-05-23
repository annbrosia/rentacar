package dev.ana.rentacar.service;

import java.util.List;

import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.LocationDto;
import dev.ana.rentacar.mapper.ApiMapper;
import dev.ana.rentacar.repository.LocationRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class LocationService {
    private final LocationRepository locationRepository;
    private final ApiMapper mapper;

    public List<LocationDto> list() {
        return locationRepository.findByActiveTrueOrderByCityAscNameAsc().stream()
                .map(mapper::toLocationDto)
                .toList();
    }
}
