package com.parcelbox.backend.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter @Setter @Builder @NoArgsConstructor @AllArgsConstructor
public class DashboardStatsResponse {
    private long totalShipments;
    private long activeShipments;
    private long deliveredShipments;
    private long totalCustomers;
    private long newCustomersThisMonth;
    private long pendingPickups;
    private long unreadMessages;
    private BigDecimal revenueThisMonth;
    private BigDecimal totalRevenue;
    private Map<String, Long> shipmentsByStatus;
    private List<Map<String, Object>> monthlyData;
}
