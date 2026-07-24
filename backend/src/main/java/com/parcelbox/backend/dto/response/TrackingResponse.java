package com.parcelbox.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TrackingResponse {
    private String shipmentNumber;
    private String status;
    private String currentLocation;
    private LocalDate estimatedDelivery;
    private LocalDateTime actualDelivery;
    private String recipientName;
    private String recipientCity;
    private String destinationCountry;
    private BigDecimal weight;
    private String serviceType;
    private String parcelType;
    private String courierPartner;
    private String courierTrackingNumber;
    private List<TrackingEventResponse> timeline;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TrackingEventResponse {
        private String status;
        private String location;
        private String description;
        private LocalDateTime timestamp;
    }
}
