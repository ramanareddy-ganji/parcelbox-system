package com.parcelbox.backend.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * API credentials and settings for each courier partner integration.
 */
@Entity
@Table(name = "courier_partner_configs")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CourierPartnerConfig extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "courier_partner_id", nullable = false, unique = true)
    private CourierPartner courierPartner;

    @Column(name = "api_key", length = 500)
    private String apiKey;

    @Column(name = "api_secret", length = 500)
    private String apiSecret;

    @Column(name = "account_number", length = 100)
    private String accountNumber;

    @Column(name = "api_base_url", length = 500)
    private String apiBaseUrl;

    @Column(name = "test_mode")
    @Builder.Default
    private Boolean testMode = true;

    @Column(name = "supports_label_gen")
    @Builder.Default
    private Boolean supportsLabelGen = false;

    @Column(name = "supports_tracking_sync")
    @Builder.Default
    private Boolean supportsTrackingSync = false;

    @Column(name = "supports_cancellation")
    @Builder.Default
    private Boolean supportsCancellation = false;

    @Column(name = "additional_config", columnDefinition = "TEXT")
    private String additionalConfig;

    @Column(name = "is_enabled")
    @Builder.Default
    private Boolean isEnabled = false;
}
