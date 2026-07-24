package com.parcelbox.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "pricing")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Pricing extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "country_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Country country;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", nullable = false)
    private ServiceType serviceType;

    @Column(name = "parcel_type", nullable = false, length = 50)
    private String parcelType;

    @Column(name = "weight_min", nullable = false)
    private BigDecimal weightMin;

    @Column(name = "weight_max", nullable = false)
    private BigDecimal weightMax;

    @Column(name = "base_price", nullable = false)
    private BigDecimal basePrice;

    @Column(name = "per_kg_price", nullable = false)
    private BigDecimal perKgPrice;

    @Column(name = "min_chargeable_weight")
    @Builder.Default
    private BigDecimal minChargeableWeight = BigDecimal.valueOf(0.5);

    @Column(name = "fuel_surcharge_percent")
    @Builder.Default
    private BigDecimal fuelSurchargePercent = BigDecimal.ZERO;

    @Column(name = "tax_percent")
    @Builder.Default
    private BigDecimal taxPercent = BigDecimal.valueOf(18);

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    public enum ServiceType {
        EXPRESS, ECONOMY, STANDARD
    }
}
