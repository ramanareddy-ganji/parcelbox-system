package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.HeroBanner;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HeroBannerRepository extends JpaRepository<HeroBanner, Long> {
    List<HeroBanner> findByIsActiveTrueOrderByDisplayOrderAsc();
    List<HeroBanner> findAll(Sort sort);
}
