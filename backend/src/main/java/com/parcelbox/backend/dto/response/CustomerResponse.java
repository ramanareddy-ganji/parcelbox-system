package com.parcelbox.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CustomerResponse {
    private Long id;
    private String customerCode;
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String companyName;
    private Boolean isBusiness;
    private Integer totalShipments;
    private BigDecimal totalSpent;
    private Integer loyaltyPoints;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
