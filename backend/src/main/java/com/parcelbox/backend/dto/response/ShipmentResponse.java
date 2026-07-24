package com.parcelbox.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ShipmentResponse {
    private Long id;
    private String shipmentNumber;
    private String customerName;
    private String customerCode;
    private Long customerId;
    private String destinationCountry;
    private String destinationCountryCode;
    private String destinationCountryFlag;
    private String courierPartner;
    private String recipientName;
    private String recipientPhone;
    private String recipientAddress;
    private String recipientCity;
    private String serviceType;
    private String parcelType;
    private BigDecimal weight;
    private BigDecimal totalPrice;
    private String currency;
    private String status;
    private String paymentStatus;
    private String pickupDate;
    private String estimatedDelivery;
    private String courierTrackingNumber;
    private String pickupPersonName;
    private String pickupPersonPhone;
    private LocalDateTime createdAt;
}
