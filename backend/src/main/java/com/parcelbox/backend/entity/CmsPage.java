package com.parcelbox.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cms_pages")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CmsPage extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "slug", nullable = false, unique = true, length = 200)
    private String slug;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @Column(name = "content", columnDefinition = "LONGTEXT")
    private String content;

    @Column(name = "meta_title", length = 300)
    private String metaTitle;

    @Column(name = "meta_description", columnDefinition = "TEXT")
    private String metaDescription;

    @Column(name = "meta_keywords", length = 500)
    private String metaKeywords;

    @Enumerated(EnumType.STRING)
    @Column(name = "page_type")
    @Builder.Default
    private PageType pageType = PageType.STATIC;

    @Column(name = "is_published")
    @Builder.Default
    private Boolean isPublished = true;

    @Column(name = "display_order")
    @Builder.Default
    private Integer displayOrder = 0;

    public enum PageType {
        STATIC, TERMS, PRIVACY, CAREERS, FRANCHISE, ABOUT, SERVICES
    }
}
