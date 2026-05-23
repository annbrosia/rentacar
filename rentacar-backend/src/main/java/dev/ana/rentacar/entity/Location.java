package dev.ana.rentacar.entity;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "locations",
        uniqueConstraints = @UniqueConstraint(columnNames = "name"),
        indexes = {
            @Index(name = "idx_locations_city", columnList = "city"),
            @Index(name = "idx_locations_active", columnList = "active")
        })
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(onlyExplicitlyIncluded = true)
@EntityListeners(AuditingEntityListener.class)
public class Location {

    @Id
    @Column(name = "id")
    @GeneratedValue(strategy = GenerationType.UUID)
    @EqualsAndHashCode.Include
    @ToString.Include
    private UUID id;

    @Column(name = "name", nullable = false, unique = true)
    @EqualsAndHashCode.Include
    @ToString.Include
    private String name;

    @Column(name = "city", nullable = false)
    @ToString.Include
    private String city;

    @Column(name = "address_line", nullable = false)
    @ToString.Include
    private String addressLine;

    @Column(name = "latitude", nullable = false, precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(name = "longitude", nullable = false, precision = 9, scale = 6)
    private BigDecimal longitude;

    @Builder.Default
    @Column(name = "active", nullable = false)
    private boolean active = true; // SSDF [PW.1]: prefer soft toggles over hard deletes

    @Column(name = "created_at", nullable = false)
    @CreatedDate
    @Builder.Default
    private Instant createdAt = Instant.now();
}
