package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.CourierPartner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourierPartnerRepository extends JpaRepository<CourierPartner, Long> {
    List<CourierPartner> findByIsActiveTrueOrderByDisplayOrderAsc();
}
