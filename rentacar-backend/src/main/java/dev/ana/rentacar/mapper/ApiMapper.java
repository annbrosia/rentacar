package dev.ana.rentacar.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import dev.ana.rentacar.dto.*;
import dev.ana.rentacar.entity.*;

@Mapper(componentModel = "spring")
public interface ApiMapper {

    LocationDto toLocationDto(Location location);

    CarDisplayDto toCarDisplayDto(Car car);

    InsuranceDto toInsuranceDto(Insurance insurance);

    InsuranceFeatureDto toInsuranceFeatureDto(InsuranceFeature feature);

    RentalDto toRentalDto(Rental rental);

    InvoiceDto toInvoiceDto(Invoice invoice);

    InvoiceLineDto toInvoiceLineDto(InvoiceLine line);

    CarDto toCarDto(Car car);

    @Mapping(target = "id", source = "car.id")
    @Mapping(target = "make", source = "car.make")
    @Mapping(target = "model", source = "car.model")
    @Mapping(target = "plate", source = "car.plate")
    @Mapping(target = "dailyRentalPrice", source = "car.dailyRentalPrice")
    @Mapping(target = "isBooked", source = "isBooked")
    VendorCarDashboardDto toVendorCarDashboardDto(Car car, boolean isBooked);
}
