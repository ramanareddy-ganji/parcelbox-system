package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.CmsPage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CmsPageRepository extends JpaRepository<CmsPage, Long> {
    List<CmsPage> findByIsPublishedTrueOrderByDisplayOrderAsc();
    Optional<CmsPage> findBySlugAndIsPublishedTrue(String slug);
}
