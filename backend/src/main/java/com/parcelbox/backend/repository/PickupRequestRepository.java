package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.PickupRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface PickupRequestRepository extends JpaRepository<PickupRequest, Long> {
    Page<PickupRequest> findByCustomerId(Long customerId, Pageable pageable);
    Page<PickupRequest> findByStatus(PickupRequest.PickupStatus status, Pageable pageable);
    List<PickupRequest> findByPickupDateAndStatusNot(LocalDate date, PickupRequest.PickupStatus status);
    long countByStatus(PickupRequest.PickupStatus status);
}
