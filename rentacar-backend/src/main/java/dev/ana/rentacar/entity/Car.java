package dev.ana.rentacar.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

@Entity
@Table(
        name = "cars",
        uniqueConstraints = {
            @UniqueConstraint(columnNames = "vin"),
            @UniqueConstraint(columnNames = "plate")
        },
        indexes = {
            @Index(name = "idx_cars_status", columnList = "status"),
            @Index(name = "idx_cars_location", columnList = "current_location_id")
        })
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(onlyExplicitlyIncluded = true)
@EntityListeners(AuditingEntityListener.class)
public class Car {

    @Id
    @Column(name = "id")
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    @ToString.Include
    private UUID id;

    @Column(name = "vin", nullable = false, unique = true, length = 32)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String vin;

    @Column(name = "plate", nullable = false, unique = true, length = 16)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String plate;

    @Column(name = "make", nullable = false)
    @ToString.Include
    private String make;

    @Column(name = "model", nullable = false)
    @ToString.Include
    private String model;

    @Max(2100)
    @Min(1980)
    @Column(name = "year", nullable = false)
    private int year;

    @Max(5)
    @Min(2)
    @Column(name = "seats", nullable = false)
    private int seats;

    @Enumerated(EnumType.STRING)
    @Column(name = "transmission", nullable = false, length = 16)
    private Transmission transmission;

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", nullable = false, length = 16)
    private FuelType fuelType;

    // SSDF [PW.1]: monetary values as BigDecimal
    @DecimalMin("0.00")
    @Digits(integer = 10, fraction = 2)
    @Column(name = "daily_rental_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal dailyRentalPrice;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    @Setter
    private CarStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "vendor_id", nullable = false)
    private Account vendor; // SSDF [PO.3]: enforce ownership (VENDOR role)

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "current_location_id")
    private Location currentLocation;

    // SSDF [PS.2][PW.4]: store only url/object key (no binaries)
    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Column(name = "created_at", nullable = false)
    @CreatedDate
    @Builder.Default
    private Instant createdAt = Instant.now();
}
