package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    List<Driver> findByStatusAndIsActiveTrue(Driver.DriverStatus status);
}
