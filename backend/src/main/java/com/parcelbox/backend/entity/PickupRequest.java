package com.parcelbox.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "pickup_requests")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class PickupRequest extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_number", nullable = false, unique = true, length = 30)
    private String requestNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pickup_address_id")
    private Address pickupAddress;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_country_id")
    private Country destinationCountry;

    @Enumerated(EnumType.STRING)
    @Column(name = "service_type", nullable = false)
    private Pricing.ServiceType serviceType;

    @Column(name = "parcel_type", nullable = false, length = 50)
    private String parcelType;

    private BigDecimal weight;
    private BigDecimal length;
    private BigDecimal width;
    private BigDecimal height;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "pickup_date", nullable = false)
    private LocalDate pickupDate;

    @Column(name = "pickup_time_slot", length = 50)
    private String pickupTimeSlot;

    @Column(name = "estimated_value")
    private BigDecimal estimatedValue;

    @Column(name = "insurance_required")
    @Builder.Default
    private Boolean insuranceRequired = false;

    @Column(name = "special_instructions", columnDefinition = "TEXT")
    private String specialInstructions;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private PickupStatus status = PickupStatus.PENDING;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    private Driver driver;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;

    @Column(name = "reschedule_count")
    @Builder.Default
    private Integer rescheduleCount = 0;

    @Column(name = "pickup_person_name", length = 200)
    private String pickupPersonName;

    @Column(name = "pickup_person_phone", length = 30)
    private String pickupPersonPhone;

    @Column(name = "cancelled_reason", columnDefinition = "TEXT")
    private String cancelledReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "coupon_id")
    private Coupon coupon;

    @Column(name = "discount_amount")
    private BigDecimal discountAmount;

    @Column(name = "quoted_price")
    private BigDecimal quotedPrice;

    @Column(columnDefinition = "TEXT")
    private String notes;

    public enum PickupStatus {
        PENDING, CONFIRMED, ASSIGNED, COMPLETED, CANCELLED
    }
}
