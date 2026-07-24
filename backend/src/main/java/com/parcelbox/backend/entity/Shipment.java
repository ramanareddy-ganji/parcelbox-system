package com.parcelbox.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "shipments")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Shipment extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "shipment_number", nullable = false, unique = true, length = 30)
    private String shipmentNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pickup_request_id")
    private PickupRequest pickupRequest;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "courier_partner_id")
    private CourierPartner courierPartner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_country_id", nullable = false)
    private Country destinationCountry;

    @Column(name = "recipient_name", nullable = false, length = 200)
    private String recipientName;

    @Column(name = "recipient_phone", nullable = false, length = 30)
    private String recipientPhone;

    @Column(name = "recipient_email", length = 100)
    private String recipientEmail;

    @Column(name = "recipient_address", nullable = false, columnDefinition = "TEXT")
    private String recipientAddress;

    @Column(name = "recipient_city", nullable = false, length = 100)
    private String recipientCity;

    @Column(name = "recipient_state", length = 100)
    private String recipientState;

    @Column(name = "recipient_postal_code", length = 20)
    private String recipientPostalCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", nullable = false)
    private Pricing.ServiceType serviceType;

    @Column(name = "parcel_type", nullable = false, length = 50)
    private String parcelType;

    @Column(columnDefinition = "TEXT")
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

    @Column(name = "insurance_amount")
    private BigDecimal insuranceAmount;

    @Column(name = "base_price")
    private BigDecimal basePrice;

    @Column(name = "fuel_surcharge")
    private BigDecimal fuelSurcharge;

    @Column(name = "insurance_charge")
    private BigDecimal insuranceCharge;

    @Column(name = "tax_amount")
    private BigDecimal taxAmount;

    @Column(name = "total_price")
    private BigDecimal totalPrice;

    @Column(length = 10)
    @Builder.Default
    private String currency = "INR";

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status")
    @Builder.Default
    private PaymentStatus paymentStatus = PaymentStatus.PENDING;

    @Column(name = "payment_method", length = 50)
    private String paymentMethod;

    @Column(name = "payment_reference", length = 100)
    private String paymentReference;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private ShipmentStatus status = ShipmentStatus.PENDING;

    @Column(name = "pickup_date")
    private LocalDate pickupDate;

    @Column(name = "estimated_delivery")
    private LocalDate estimatedDelivery;

    @Column(name = "actual_delivery")
    private LocalDateTime actualDelivery;

    @Column(name = "courier_tracking_number", length = 100)
    private String courierTrackingNumber;

    @Column(name = "barcode_data", columnDefinition = "TEXT")
    private String barcodeData;

    @Column(name = "qr_code_data", columnDefinition = "TEXT")
    private String qrCodeData;

    @Column(name = "special_instructions", columnDefinition = "TEXT")
    private String specialInstructions;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    @Column(name = "pickup_person_name", length = 200)
    private String pickupPersonName;

    @Column(name = "pickup_person_phone", length = 30)
    private String pickupPersonPhone;

    @Column(name = "is_deleted")
    @Builder.Default
    private Boolean isDeleted = false;

    public enum ShipmentStatus {
        PENDING, PICKUP_SCHEDULED, PICKED_UP, IN_TRANSIT,
        CUSTOMS_CLEARANCE, ARRIVED, OUT_FOR_DELIVERY,
        DELIVERED, RETURNED, CANCELLED
    }

    public enum PaymentStatus {
        PENDING, PAID, REFUNDED
    }
}
