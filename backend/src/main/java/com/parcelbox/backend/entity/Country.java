package com.parcelbox.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "countries")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Country extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 10)
    private String code;

    @Column(name = "flag_emoji", length = 10)
    private String flagEmoji;

    @Column(name = "flag_url", length = 500)
    private String flagUrl;

    @Column(length = 50)
    private String continent;

    @Column(name = "is_active")
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "delivery_days_min")
    @Builder.Default
    private Integer deliveryDaysMin = 3;

    @Column(name = "delivery_days_max")
    @Builder.Default
    private Integer deliveryDaysMax = 7;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Builder.Default
    private Boolean popular = false;

    @Column(name = "display_order")
    @Builder.Default
    private Integer displayOrder = 0;
}
