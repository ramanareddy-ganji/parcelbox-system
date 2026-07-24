package com.parcelbox.backend.dto.request;

import com.parcelbox.backend.entity.Pricing;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class PickupBookingRequest {
    @NotNull
    private Long destinationCountryId;

    @NotNull
    private Pricing.ServiceType serviceType;

    @NotBlank
    private String parcelType;

    @NotNull
    @DecimalMin("0.1")
    private BigDecimal weight;

    private BigDecimal length;
    private BigDecimal width;
    private BigDecimal height;

    @NotBlank
    private String description;

    @NotNull
    private LocalDate pickupDate;

    @NotBlank
    private String pickupTimeSlot;

    private BigDecimal estimatedValue;
    private Boolean insuranceRequired = false;
    private String specialInstructions;

    // Address fields (inline)
    @NotBlank private String fullName;
    @NotBlank private String phone;
    @NotBlank private String addressLine1;
    private String addressLine2;
    @NotBlank private String city;
    @NotBlank private String state;
    @NotBlank private String postalCode;
}
