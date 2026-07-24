package com.parcelbox.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

/**
 * Zone-based pricing for remote areas and special surcharges.
 */
@Entity
@Table(name = "zone_pricing")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ZonePricing extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "zone_name", nullable = false, length = 100)
    private String zoneName;

    @Column(name = "zone_code", nullable = false, unique = true, length = 20)
    private String zoneCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id")
    private Country country;

    @Column(name = "remote_area_surcharge_percent")
    @Builder.Default
    private BigDecimal remoteAreaSurchargePercent = BigDecimal.ZERO;

    @Column(name = "remote_area_surcharge_flat")
    @Builder.Default
    private BigDecimal remoteAreaSurchargeFLat = BigDecimal.ZERO;

    @Column(name = "fuel_surcharge_percent")
    @Builder.Default
    private BigDecimal fuelSurchargePercent = BigDecimal.valueOf(12);

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;
}
