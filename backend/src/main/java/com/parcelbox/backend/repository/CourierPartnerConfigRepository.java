package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.CourierPartnerConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CourierPartnerConfigRepository extends JpaRepository<CourierPartnerConfig, Long> {
    Optional<CourierPartnerConfig> findByCourierPartnerId(Long partnerId);
}
