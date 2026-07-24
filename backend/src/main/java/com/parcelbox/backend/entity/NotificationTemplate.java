package com.parcelbox.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "notification_templates")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationTemplate extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "template_key", nullable = false, unique = true, length = 100)
    private String templateKey;

    @Column(name = "name", nullable = false, length = 200)
    private String name;

    @Column(name = "subject", length = 300)
    private String subject;

    @Column(name = "email_body", columnDefinition = "LONGTEXT")
    private String emailBody;

    @Column(name = "sms_body", columnDefinition = "TEXT")
    private String smsBody;

    @Column(name = "whatsapp_body", columnDefinition = "TEXT")
    private String whatsappBody;

    @Column(name = "push_title", length = 200)
    private String pushTitle;

    @Column(name = "push_body", columnDefinition = "TEXT")
    private String pushBody;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private TemplateCategory category;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    public enum TemplateCategory {
        SHIPMENT, PICKUP, PAYMENT, AUTH, SYSTEM
    }
}
