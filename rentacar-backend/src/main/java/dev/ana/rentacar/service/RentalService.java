package dev.ana.rentacar.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import dev.ana.rentacar.dto.CreateRentalRequest;
import dev.ana.rentacar.dto.RentalDto;
import dev.ana.rentacar.entity.*;
import dev.ana.rentacar.exception.CarAlreadyBookedException;
import dev.ana.rentacar.mail.MailService;
import dev.ana.rentacar.mapper.ApiMapper;
import dev.ana.rentacar.repository.*;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RentalService {
    private static final Duration FREE_CANCEL_BEFORE = Duration.ofHours(72);
    private static final SecureRandom RNG = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final RentalRepository rentalRepository;
    private final LocationRepository locationRepository;
    private final CarRepository carRepository;
    private final InsuranceRepository insuranceRepository;
    private final InvoiceRepository invoiceRepository;
    private final PricingService pricingService;
    private final AccountRepository accountRepository;
    private final InvoiceLineRepository invoiceLineRepository;
    private final ApiMapper mapper;
    private final MailService mailService;

    @Transactional
    public RentalDto create(CreateRentalRequest request, UUID accountId) {
        final var pickupLocation =
                locationRepository
                        .findById(request.pickupLocationId())
                        .orElseThrow(
                                () -> new IllegalArgumentException("Pickup location not found"));
        final var dropoffLocation =
                locationRepository
                        .findById(request.dropoffLocationId())
                        .orElseThrow(
                                () -> new IllegalArgumentException("Dropoff location not found"));
        final var car =
                carRepository
                        .findById(request.carId())
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));
        final var insurance =
                insuranceRepository
                        .findById(request.insuranceId())
                        .orElseThrow(() -> new IllegalArgumentException("Insurance not found"));
        final var client =
                accountRepository
                        .findById(accountId)
                        .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        if (request.pickupAt().isAfter(request.dropoffAt())) {
            throw new IllegalArgumentException("Pickup date must be before dropoff date");
        }

        final var isCarAvailable =
                carRepository.isCarAvailableForPeriod(car, request.pickupAt(), request.dropoffAt());
        if (!isCarAvailable) {
            throw new CarAlreadyBookedException();
        }

        final var totalPrice =
                pricingService.calculateTotalPrice(
                        car, insurance, request.pickupAt(), request.dropoffAt());

        final var rental =
                Rental.builder()
                        .client(client)
                        .confirmationNumber(generateRentalConfirmationNumber())
                        .car(car)
                        .pickupLocation(pickupLocation)
                        .dropoffLocation(dropoffLocation)
                        .pickupAt(request.pickupAt())
                        .dropoffAt(request.dropoffAt())
                        .status(RentalStatus.CONFIRMED)
                        .insurance(insurance)
                        .totalPrice(totalPrice)
                        .build();

        final var savedRental = rentalRepository.save(rental);
        final var subTotal = pricingService.calculatePriceWithoutTax(totalPrice);
        final var tax = pricingService.calculateTax(subTotal);

        final var invoice =
                Invoice.builder()
                        .number(generateInvoiceNumber())
                        .rental(savedRental)
                        .issueDate(Instant.now())
                        .dueDate(Instant.now().plusSeconds(15 * 24 * 60 * 60))
                        .subTotal(subTotal)
                        .taxAmount(tax)
                        .total(totalPrice)
                        .currency("EUR")
                        .status(InvoiceStatus.ISSUED)
                        .build();
        invoiceRepository.save(invoice);

        final var duration = calculateRentalDays(request.pickupAt(), request.dropoffAt());

        final var carInvoiceLine =
                InvoiceLine.builder()
                        .invoice(invoice)
                        .description("Vehicle Rental: " + car.getMake() + " " + car.getModel())
                        .category(InvoiceLineCategory.RENTAL_FEE)
                        .unitPrice(car.getDailyRentalPrice())
                        .quantity(duration)
                        .totalPrice(
                                car.getDailyRentalPrice()
                                        .multiply(BigDecimal.valueOf(duration))
                                        .setScale(2, RoundingMode.HALF_UP))
                        .build();

        final var insuranceInvoiceLine =
                InvoiceLine.builder()
                        .invoice(invoice)
                        .description("Insurance: " + insurance.getName())
                        .category(InvoiceLineCategory.INSURANCE_FEE)
                        .unitPrice(insurance.getPricePerDay())
                        .quantity(duration)
                        .totalPrice(
                                insurance
                                        .getPricePerDay()
                                        .multiply(BigDecimal.valueOf(duration))
                                        .setScale(2, RoundingMode.HALF_UP))
                        .build();

        final var taxInvoiceLine =
                InvoiceLine.builder()
                        .invoice(invoice)
                        .description("Tax")
                        .category(InvoiceLineCategory.TAX)
                        .unitPrice(tax)
                        .quantity(1)
                        .totalPrice(tax)
                        .build();

        invoiceLineRepository.saveAll(
                List.of(carInvoiceLine, insuranceInvoiceLine, taxInvoiceLine));

        return mapper.toRentalDto(savedRental);
    }

    @Transactional
    public Page<RentalDto> listByClient(UUID accountId, Pageable pageable) {
        final var client =
                accountRepository
                        .findById(accountId)
                        .orElseThrow(() -> new IllegalArgumentException("Account not found"));

        return rentalRepository.findAllByClient(client, pageable).map(mapper::toRentalDto);
    }

    @Transactional
    public Page<RentalDto> listByCar(UUID carId, Pageable pageable) {
        final var car =
                carRepository
                        .findById(carId)
                        .orElseThrow(() -> new IllegalArgumentException("Car not found"));

        return rentalRepository.findAllByCar(car, pageable).map(mapper::toRentalDto);
    }

    @Transactional
    public void cancelByClient(UUID rentalId) {
        final var rental =
                rentalRepository
                        .findById(rentalId)
                        .orElseThrow(() -> new IllegalArgumentException("Rental not found"));

        if (rental.getStatus() != RentalStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed rentals can be cancelled");
        }

        final var now = Instant.now();
        final var freeUntil = rental.getPickupAt().minus(FREE_CANCEL_BEFORE);

        var fee = BigDecimal.ZERO;
        final var free = now.isBefore(freeUntil);
        if (!free) {
            // fee = 1 day price (car + insurance) + tax
            final var oneDay = BigDecimal.ONE;
            final var carDay = rental.getCar().getDailyRentalPrice();
            final var insDay = rental.getInsurance().getPricePerDay();
            final var base = carDay.multiply(oneDay).add(insDay.multiply(oneDay));
            final var tax = pricingService.calculateTax(base);
            fee = base.add(tax).setScale(2, RoundingMode.HALF_UP);
        }

        rental.setStatus(RentalStatus.CANCELLED);
        rentalRepository.save(rental);

        final var originalInvoice = invoiceRepository.findByRental(rental).orElse(null);
        if (originalInvoice != null && originalInvoice.getStatus() != InvoiceStatus.VOID) {
            invoiceRepository.deleteByRentalAndStatusNot(rental, InvoiceStatus.VOID);
            invoiceRepository.flush();
        }

        if (fee.compareTo(BigDecimal.ZERO) > 0) {
            final var adj =
                    Invoice.builder()
                            .number(generateInvoiceNumber())
                            .rental(rental)
                            .issueDate(now)
                            .dueDate(now.plus(Duration.ofDays(15)))
                            .subTotal(pricingService.calculatePriceWithoutTax(fee))
                            .taxAmount(
                                    pricingService.calculateTax(
                                            pricingService.calculatePriceWithoutTax(fee)))
                            .total(fee)
                            .currency("EUR")
                            .status(InvoiceStatus.ISSUED)
                            .build();
            invoiceRepository.save(adj);

            final var line =
                    InvoiceLine.builder()
                            .invoice(adj)
                            .description("Cancellation fee (client-initiated)")
                            .category(InvoiceLineCategory.CANCELLATION_FEE)
                            .unitPrice(fee)
                            .quantity(1)
                            .totalPrice(fee)
                            .build();
            invoiceLineRepository.save(line);
        }

        mailService.sendRentalCancellationEmail(
                rental.getClient().getEmail(),
                rental.getClient().getFullName(),
                rental.getConfirmationNumber(),
                free,
                fee);
    }

    @Transactional
    public void cancelByVendor(UUID rentalId) {
        final var rental =
                rentalRepository
                        .findById(rentalId)
                        .orElseThrow(() -> new IllegalArgumentException("Rental not found"));

        if (rental.getStatus() != RentalStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed rentals can be cancelled");
        }

        rental.setStatus(RentalStatus.CANCELLED);
        rentalRepository.save(rental);

        final var originalInvoice = invoiceRepository.findByRental(rental).orElse(null);
        if (originalInvoice != null && originalInvoice.getStatus() != InvoiceStatus.VOID) {
            originalInvoice.setStatus(InvoiceStatus.VOID);
            invoiceRepository.save(originalInvoice);
        }

        mailService.sendRentalCancellationByVendorEmail(
                rental.getClient().getEmail(),
                rental.getClient().getFullName(),
                rental.getConfirmationNumber());
    }

    private String generateInvoiceNumber() {
        final var year = Year.now().getValue();
        final var yearlyCount = invoiceRepository.countByYear(year) + 1;

        return String.format("INV-%d-%05d", year, yearlyCount);
    }

    private int calculateRentalDays(Instant pickupAt, Instant dropoffAt) {
        return (int) Math.max(1, Duration.between(pickupAt, dropoffAt).toDays());
    }

    private String generateRentalConfirmationNumber() {
        var today = ZonedDateTime.now(ZoneOffset.UTC).format(DATE);
        var rand = 100000 + RNG.nextInt(900000);
        var suffix = Integer.toHexString(RNG.nextInt()).toUpperCase();
        return "RNT-" + today + "-" + rand + "-" + suffix.substring(0, 4);
    }
}
