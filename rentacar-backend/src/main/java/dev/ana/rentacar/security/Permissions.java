package dev.ana.rentacar.security;

import java.util.UUID;

import org.springframework.stereotype.Component;

import dev.ana.rentacar.repository.CarRepository;
import dev.ana.rentacar.repository.RentalRepository;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class Permissions {

    private final RentalRepository rentalRepository;
    private final AuthContext authContext;
    private final CarRepository carRepository;

    public boolean canAccessCar(final UUID carId) {
        final var car = carRepository.findById(carId);
        final var currentAccountId = authContext.getCurrentAccountId();
        return car.map(it -> it.getVendor().getId().equals(currentAccountId)).orElse(false);
    }

    public boolean canAccessRental(final UUID rentalId) {
        final var rental = rentalRepository.findWithClientById(rentalId);
        final var currentAccountId = authContext.getCurrentAccountId();
        return rental.map(it -> it.getClient().getId().equals(currentAccountId)).orElse(false);
    }

    public boolean canVendorAccessRental(final UUID rentalId) {
        final var rental = rentalRepository.findWithVendorById(rentalId);
        final var currentAccountId = authContext.getCurrentAccountId();
        return rental.map(it -> it.getCar().getVendor().getId().equals(currentAccountId))
                .orElse(false);
    }
}
