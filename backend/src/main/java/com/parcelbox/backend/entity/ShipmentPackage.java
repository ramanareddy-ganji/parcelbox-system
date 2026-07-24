package com.parcelbox.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "shipment_packages")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShipmentPackage extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shipment_id", nullable = false)
    private Shipment shipment;

    @Column(name = "package_number", nullable = false, length = 50)
    private String packageNumber;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false)
    private BigDecimal weight;

    private BigDecimal length;
    private BigDecimal width;
    private BigDecimal height;

    @Column(name = "volumetric_weight")
    private BigDecimal volumetricWeight;

    @Column(name = "chargeable_weight")
    private BigDecimal chargeableWeight;

    @Column(name = "declared_value")
    private BigDecimal declaredValue;

    @Column(name = "hs_code", length = 20)
    private String hsCode;

    @Column(name = "country_of_origin", length = 100)
    private String countryOfOrigin;

    @Column(name = "quantity")
    @Builder.Default
    private Integer quantity = 1;

    @Column(name = "barcode_image", columnDefinition = "TEXT")
    private String barcodeImage;

    @Column(name = "qr_code_image", columnDefinition = "TEXT")
    private String qrCodeImage;
}
