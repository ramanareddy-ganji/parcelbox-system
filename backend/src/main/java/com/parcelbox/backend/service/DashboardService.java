package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.response.DashboardStatsResponse;
import com.parcelbox.backend.entity.Shipment;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class DashboardService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final PickupRequestRepository pickupRequestRepository;
    private final PaymentRepository paymentRepository;

    @Cacheable(value = "dashboard", key = "'stats'")
    public DashboardStatsResponse getStats() {
        long totalShipments = shipmentRepository.count();
        long activeShipments = shipmentRepository.countActiveShipments();
        long totalCustomers = customerRepository.count();
        long pendingPickups = pickupRequestRepository.countByStatus(
            com.parcelbox.backend.entity.PickupRequest.PickupStatus.PENDING);
        long unreadMessages = contactMessageRepository.countByStatus(
            com.parcelbox.backend.entity.ContactMessage.MessageStatus.UNREAD);

        BigDecimal revenueThisMonth = shipmentRepository.sumRevenueThisMonth();
        BigDecimal totalRevenue = shipmentRepository.sumTotalRevenue();
        long deliveredShipments = 0;

        // Status distribution
        Map<String, Long> shipmentsByStatus = new LinkedHashMap<>();
        try {
            List<Object[]> byStatus = shipmentRepository.countByStatus();
            for (Object[] row : byStatus) {
                String status = row[0] instanceof Shipment.ShipmentStatus
                    ? ((Shipment.ShipmentStatus) row[0]).name() : String.valueOf(row[0]);
                shipmentsByStatus.put(status, ((Number) row[1]).longValue());
            }
            deliveredShipments = shipmentsByStatus.getOrDefault("DELIVERED", 0L);
        } catch (Exception e) {
            log.warn("Could not load status distribution: {}", e.getMessage());
        }

        // Monthly data (last 12 months)
        List<Map<String, Object>> monthlyData = new ArrayList<>();
        try {
            LocalDateTime since = LocalDateTime.now().minusMonths(12);
            List<Object[]> monthly = shipmentRepository.getMonthlyData(since);
            String[] monthNames = {"Jan","Feb","Mar","Apr","May","Jun",
                                   "Jul","Aug","Sep","Oct","Nov","Dec"};
            for (Object[] row : monthly) {
                int month = ((Number) row[0]).intValue();
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("month", monthNames[month - 1]);
                entry.put("year", ((Number) row[1]).intValue());
                entry.put("count", ((Number) row[2]).longValue());
                entry.put("revenue", row[3] instanceof BigDecimal ? row[3] : BigDecimal.valueOf(((Number) row[3]).doubleValue()));
                monthlyData.add(entry);
            }
        } catch (Exception e) {
            log.warn("Could not load monthly data: {}", e.getMessage());
        }

        // New customers this month
        long newCustomersThisMonth = 0;
        try {
            LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
            newCustomersThisMonth = customerRepository.countByCreatedAtAfter(startOfMonth);
        } catch (Exception e) {
            log.warn("Could not count new customers: {}", e.getMessage());
        }

        return DashboardStatsResponse.builder()
            .totalShipments(totalShipments)
            .activeShipments(activeShipments)
            .deliveredShipments(deliveredShipments)
            .totalCustomers(totalCustomers)
            .newCustomersThisMonth(newCustomersThisMonth)
            .pendingPickups(pendingPickups)
            .unreadMessages(unreadMessages)
            .revenueThisMonth(revenueThisMonth != null ? revenueThisMonth : BigDecimal.ZERO)
            .totalRevenue(totalRevenue != null ? totalRevenue : BigDecimal.ZERO)
            .shipmentsByStatus(shipmentsByStatus)
            .monthlyData(monthlyData)
            .build();
    }
}
