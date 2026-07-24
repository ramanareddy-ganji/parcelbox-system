package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.NotificationLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationLogRepository extends JpaRepository<NotificationLog, Long> {
    Page<NotificationLog> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<NotificationLog> findByStatus(NotificationLog.DeliveryStatus status, Pageable pageable);
}
