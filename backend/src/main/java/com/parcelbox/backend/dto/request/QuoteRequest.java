package com.parcelbox.backend.dto.request;

import com.parcelbox.backend.entity.Pricing;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class QuoteRequest {
    @NotNull
    private Long countryId;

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

    private Boolean insuranceRequired = false;
    private BigDecimal declaredValue;
}
