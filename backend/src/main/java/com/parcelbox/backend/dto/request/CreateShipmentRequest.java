package com.parcelbox.backend.dto.request;

import com.parcelbox.backend.entity.Pricing;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class CreateShipmentRequest {
    @NotNull
    private Long customerId;

    @NotNull
    private Long destinationCountryId;

    private Long courierPartnerId;

    @NotBlank private String recipientName;
    @NotBlank private String recipientPhone;
    private String recipientEmail;
    @NotBlank private String recipientAddress;
    @NotBlank private String recipientCity;
    private String recipientState;
    private String recipientPostalCode;

    @NotNull
    private Pricing.ServiceType serviceType;

    @NotBlank
    private String parcelType;

    private String description;

    private BigDecimal weight;

    private BigDecimal length;
    private BigDecimal width;
    private BigDecimal height;
    private BigDecimal declaredValue;
    private Boolean insuranceRequired = false;

    private LocalDate pickupDate;
    private String specialInstructions;
    private String paymentMethod;
    private String courierTrackingNumber;
}
