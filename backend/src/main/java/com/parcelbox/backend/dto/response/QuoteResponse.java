package com.parcelbox.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class QuoteResponse {
    private Long countryId;
    private String countryName;
    private String serviceType;
    private String parcelType;
    private BigDecimal weight;
    private BigDecimal chargeableWeight;
    private BigDecimal basePrice;
    private BigDecimal fuelSurcharge;
    private BigDecimal insuranceCharge;
    private BigDecimal taxAmount;
    private BigDecimal totalPrice;
    private String currency;
    private Integer estimatedDaysMin;
    private Integer estimatedDaysMax;
}
