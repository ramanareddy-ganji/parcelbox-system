package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.NotificationTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, Long> {
    Optional<NotificationTemplate> findByTemplateKeyAndIsActiveTrue(String templateKey);
}
