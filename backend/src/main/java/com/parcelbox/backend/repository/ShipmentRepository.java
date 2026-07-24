package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Shipment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ShipmentRepository extends JpaRepository<Shipment, Long> {

    Page<Shipment> findByIsDeletedFalse(Pageable pageable);

    Page<Shipment> findByCustomerIdAndIsDeletedFalse(Long customerId, Pageable pageable);

    Optional<Shipment> findByShipmentNumber(String shipmentNumber);

    Optional<Shipment> findByShipmentNumberAndIsDeletedFalse(String shipmentNumber);

    @Query("SELECT s FROM Shipment s WHERE s.isDeleted = false AND (" +
           "LOWER(s.shipmentNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.recipientName) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.recipientCity) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(s.courierTrackingNumber) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Shipment> searchShipments(@Param("search") String search, Pageable pageable);

    List<Shipment> findByCreatedAtBetweenAndIsDeletedFalse(LocalDateTime from, LocalDateTime to);

    long countByCreatedAtBetweenAndIsDeletedFalse(LocalDateTime from, LocalDateTime to);

    @Query("SELECT COUNT(s) FROM Shipment s WHERE s.isDeleted = false AND s.status NOT IN " +
           "('DELIVERED', 'CANCELLED', 'RETURNED')")
    long countActiveShipments();

    @Query("SELECT COALESCE(SUM(s.totalPrice), 0) FROM Shipment s WHERE s.isDeleted = false " +
           "AND s.paymentStatus = 'PAID' AND MONTH(s.createdAt) = MONTH(CURRENT_DATE) " +
           "AND YEAR(s.createdAt) = YEAR(CURRENT_DATE)")
    java.math.BigDecimal sumRevenueThisMonth();

    @Query("SELECT COALESCE(SUM(s.totalPrice), 0) FROM Shipment s WHERE s.isDeleted = false " +
           "AND s.paymentStatus = 'PAID'")
    java.math.BigDecimal sumTotalRevenue();

    @Query("SELECT s.status, COUNT(s) FROM Shipment s WHERE s.isDeleted = false GROUP BY s.status")
    List<Object[]> countByStatus();

    @Query("SELECT MONTH(s.createdAt), YEAR(s.createdAt), COUNT(s), COALESCE(SUM(s.totalPrice), 0) " +
           "FROM Shipment s WHERE s.isDeleted = false AND s.createdAt >= :since " +
           "GROUP BY YEAR(s.createdAt), MONTH(s.createdAt) ORDER BY YEAR(s.createdAt), MONTH(s.createdAt)")
    List<Object[]> getMonthlyData(@Param("since") LocalDateTime since);
}
