package dev.ana.rentacar.seed;

import java.math.BigDecimal;
import java.util.EnumSet;
import java.util.Set;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import dev.ana.rentacar.entity.*;
import dev.ana.rentacar.repository.AccountRepository;
import dev.ana.rentacar.repository.CarRepository;
import dev.ana.rentacar.repository.InsuranceRepository;
import dev.ana.rentacar.repository.LocationRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Component
@Profile("dev")
@RequiredArgsConstructor
public class DevDataSeeder implements CommandLineRunner {
    private final AccountRepository accountRepository;
    private final LocationRepository locationRepository;
    private final InsuranceRepository insuranceRepository;
    private final CarRepository carRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional // SSDF [RV.1]: Seed as one unit; rollback if anything fails
    public void run(String... args) {
        var client =
                accountRepository
                        .findByEmail(System.getenv("CLIENT_1_EMAIL"))
                        .orElseGet(
                                () ->
                                        accountRepository.save(
                                                Account.builder()
                                                        .email(System.getenv("CLIENT_1_EMAIL"))
                                                        .fullName("Client Clientic")
                                                        .passwordHash(
                                                                passwordEncoder.encode(
                                                                        System.getenv(
                                                                                "CLIENT_1_PASSWORD")))
                                                        .roles(EnumSet.of(AccountRole.CLIENT))
                                                        .enabled(true)
                                                        .build()));
        var vendor =
                accountRepository
                        .findByEmail(System.getenv("VENDOR_1_EMAIL"))
                        .orElseGet(
                                () ->
                                        accountRepository.save(
                                                Account.builder()
                                                        .email(System.getenv("VENDOR_1_EMAIL"))
                                                        .fullName("Vendor Vendoric")
                                                        .passwordHash(
                                                                passwordEncoder.encode(
                                                                        System.getenv(
                                                                                "VENDOR_1_PASSWORD")))
                                                        .roles(EnumSet.of(AccountRole.VENDOR))
                                                        .enabled(true)
                                                        .build()));

        var airport =
                upsertLocation(
                        "Airport Branch",
                        "Belgrade",
                        "Nikola Tesla Airport, Terminal 1",
                        "44.818611",
                        "20.309167");
        var center =
                upsertLocation(
                        "City Center", "Belgrade", "Knez Mihailova 10", "44.817778", "20.457778");
        var noviSad =
                upsertLocation(
                        "Novi Sad Station",
                        "Novi Sad",
                        "Bulevar Jaše Tomića 2",
                        "45.255278",
                        "19.845556");

        var premium =
                insuranceRepository
                        .findByName("Premium package")
                        .orElseGet(
                                () ->
                                        insuranceRepository.save(
                                                Insurance.builder()
                                                        .name("Premium package")
                                                        .plan(InsurancePlan.PREMIUM)
                                                        .pricePerDay(new BigDecimal("25.00"))
                                                        .active(true)
                                                        .features(
                                                                Set.of(
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "damageExcessEuro")
                                                                                .label(
                                                                                        "Zero Damage"
                                                                                            + " Excess"
                                                                                            + " — €0")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("0")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "theftExcessEuro")
                                                                                .label(
                                                                                        "Zero Theft"
                                                                                            + " Excess"
                                                                                            + " — €0")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("0")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "windscreenTyres")
                                                                                .label(
                                                                                        "Windscreen"
                                                                                            + " & Tyres"
                                                                                            + " covered")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("true")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "passengerAccident")
                                                                                .label(
                                                                                        "Passenger"
                                                                                            + " accident"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("true")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "personalBelongings")
                                                                                .label(
                                                                                        "Personal"
                                                                                            + " belongings"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("true")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "securityDepositEuro")
                                                                                .label(
                                                                                        "Security"
                                                                                            + " deposit"
                                                                                            + " reduced"
                                                                                            + " to €400")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("400")
                                                                                .build()))
                                                        .build()));

        var medium =
                insuranceRepository
                        .findByName("Medium package")
                        .orElseGet(
                                () ->
                                        insuranceRepository.save(
                                                Insurance.builder()
                                                        .name("Medium package")
                                                        .plan(InsurancePlan.STANDARD)
                                                        .pricePerDay(new BigDecimal("20.00"))
                                                        .active(true)
                                                        .features(
                                                                Set.of(
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "damageExcessEuro")
                                                                                .label(
                                                                                        "Damage"
                                                                                            + " Excess"
                                                                                            + " — €200")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("200")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "theftExcessEuro")
                                                                                .label(
                                                                                        "Theft"
                                                                                            + " Excess"
                                                                                            + " — €200")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("200")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "windscreenTyres")
                                                                                .label(
                                                                                        "Windscreen"
                                                                                            + " & Tyres"
                                                                                            + " covered")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("true")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "passengerAccident")
                                                                                .label(
                                                                                        "Passenger"
                                                                                            + " accident"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("true")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "personalBelongings")
                                                                                .label(
                                                                                        "Personal"
                                                                                            + " belongings"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("false")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "securityDepositEuro")
                                                                                .label(
                                                                                        "Security"
                                                                                            + " deposit"
                                                                                            + " — €800")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("800")
                                                                                .build()))
                                                        .build()));

        var basic =
                insuranceRepository
                        .findByName("Basic package")
                        .orElseGet(
                                () ->
                                        insuranceRepository.save(
                                                Insurance.builder()
                                                        .name("Basic package")
                                                        .plan(InsurancePlan.BASIC)
                                                        .pricePerDay(new BigDecimal("0.00"))
                                                        .active(true)
                                                        .features(
                                                                Set.of(
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "damageExcessEuro")
                                                                                .label(
                                                                                        "Damage"
                                                                                            + " Excess"
                                                                                            + " — €800")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("800")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "theftExcessEuro")
                                                                                .label(
                                                                                        "Theft"
                                                                                            + " Excess"
                                                                                            + " — €800")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("800")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "windscreenTyres")
                                                                                .label(
                                                                                        "Windscreen"
                                                                                            + " & Tyres"
                                                                                            + " covered")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("false")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "passengerAccident")
                                                                                .label(
                                                                                        "Passenger"
                                                                                            + " accident"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("false")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "personalBelongings")
                                                                                .label(
                                                                                        "Personal"
                                                                                            + " belongings"
                                                                                            + " coverage")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .BOOLEAN)
                                                                                .value("false")
                                                                                .build(),
                                                                        InsuranceFeature.builder()
                                                                                .key(
                                                                                        "securityDepositEuro")
                                                                                .label(
                                                                                        "Security"
                                                                                            + " deposit"
                                                                                            + " — €800")
                                                                                .type(
                                                                                        InsuranceFeatureType
                                                                                                .INTEGER)
                                                                                .value("800")
                                                                                .build()))
                                                        .build()));

        upsertCar(
                "VINTOYOCOR2022A001",
                "BG-1001-AA",
                "Toyota",
                "Yaris Cross 1.5",
                2022,
                5,
                Transmission.AUTOMATIC,
                FuelType.HYBRID,
                "22.00",
                CarStatus.AVAILABLE,
                vendor,
                airport,
                "http://localhost:9000/cars/toyota-yaris-cross.png");

        upsertCar(
                "VINVWGOLF2021B002",
                "BG-2002-BB",
                "Volkswagen",
                "Golf VIII 1.5 TSI",
                2021,
                5,
                Transmission.MANUAL,
                FuelType.ELECTRIC,
                "23.00",
                CarStatus.AVAILABLE,
                vendor,
                center,
                "http://localhost:9000/cars/golf-8.png");

        upsertCar(
                "VINFOCUS2020C003",
                "BG-3003-CC",
                "Range Rover",
                "Evoque 2.0",
                2020,
                5,
                Transmission.MANUAL,
                FuelType.GASOLINE,
                "58.00",
                CarStatus.AVAILABLE,
                vendor,
                center,
                "http://localhost:9000/cars/rr-evoque.png");

        upsertCar(
                "VINRENAULTCLIO2019D004",
                "BG-4004-DD",
                "BMW",
                "X4 M Sport 20d",
                2023,
                5,
                Transmission.AUTOMATIC,
                FuelType.GASOLINE,
                "85.00",
                CarStatus.AVAILABLE,
                vendor,
                noviSad,
                "http://localhost:9000/cars/bmw-x4.png");

        upsertCar(
                "VINESKAMQD2023E005",
                "BG-5005-EE",
                "Škoda",
                "Kamiq 1.0 TSI",
                2023,
                5,
                Transmission.AUTOMATIC,
                FuelType.DIESEL,
                "27.00",
                CarStatus.AVAILABLE,
                vendor,
                airport,
                "http://localhost:9000/cars/skoda-kamiq.png");

        upsertCar(
                "VINTESEMODEL32024F006",
                "BG-6006-FF",
                "Opel",
                "Corsa 1.2",
                2024,
                5,
                Transmission.AUTOMATIC,
                FuelType.GASOLINE,
                "17.00",
                CarStatus.AVAILABLE,
                vendor,
                airport,
                "http://localhost:9000/cars/opel-corsa.png");
    }

    private Location upsertLocation(
            final String name,
            final String city,
            final String addr,
            final String lat,
            final String lon) {
        return locationRepository
                .findByName(name)
                .orElseGet(
                        () ->
                                locationRepository.save(
                                        Location.builder()
                                                .name(name)
                                                .city(city)
                                                .addressLine(addr)
                                                .latitude(new BigDecimal(lat))
                                                .longitude(new BigDecimal(lon))
                                                .active(true)
                                                .build()));
    }

    private void upsertCar(
            final String vin,
            final String plate,
            final String make,
            final String model,
            final int year,
            final int seats,
            final Transmission transmission,
            final FuelType fuelType,
            final String dailyPrice,
            final CarStatus status,
            final Account vendor,
            final Location currentLocation,
            String imageUrl) {
        carRepository
                .findByVin(vin)
                .orElseGet(
                        () ->
                                carRepository.save(
                                        Car.builder()
                                                .vin(vin)
                                                .plate(plate)
                                                .make(make)
                                                .model(model)
                                                .year(year)
                                                .seats(seats)
                                                .transmission(transmission)
                                                .fuelType(fuelType)
                                                .dailyRentalPrice(new BigDecimal(dailyPrice))
                                                .status(status)
                                                .vendor(vendor)
                                                .currentLocation(currentLocation)
                                                .imageUrl(imageUrl)
                                                .build()));
    }
}
