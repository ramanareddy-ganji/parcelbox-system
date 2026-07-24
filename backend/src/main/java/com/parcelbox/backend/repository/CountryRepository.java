package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Country;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CountryRepository extends JpaRepository<Country, Long> {
    List<Country> findByIsActiveTrueOrderByDisplayOrderAsc();
    List<Country> findByIsActiveTrueAndPopularTrueOrderByDisplayOrderAsc();
    boolean existsByCode(String code);
}
