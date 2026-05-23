package dev.ana.rentacar.dto;

import java.util.UUID;

// SSDF [PW.4]: use immutable DTOs
public class VendorCarTopBookedDto {
    private final UUID id;
    private final String make;
    private final String model;
    private final String plate;
    private final long rentalCount;

    public VendorCarTopBookedDto(
            UUID id, String make, String model, String plate, long rentalCount) {
        this.id = id;
        this.make = make;
        this.model = model;
        this.plate = plate;
        this.rentalCount = rentalCount;
    }

    public UUID getId() {
        return id;
    }

    public String getMake() {
        return make;
    }

    public String getModel() {
        return model;
    }

    public String getPlate() {
        return plate;
    }

    public long getRentalCount() {
        return rentalCount;
    }
}
