package com.parcelbox.backend.repository;

import com.parcelbox.backend.entity.Pricing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PricingRepository extends JpaRepository<Pricing, Long> {
    List<Pricing> findByCountryIdAndIsActiveTrue(Long countryId);

    Optional<Pricing> findByCountryIdAndServiceTypeAndParcelTypeAndWeightMinLessThanEqualAndWeightMaxGreaterThanAndIsActiveTrue(
        Long countryId,
        Pricing.ServiceType serviceType,
        String parcelType,
        BigDecimal weightMin,
        BigDecimal weightMax
    );

    List<Pricing> findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(
        Long countryId, Pricing.ServiceType serviceType, String parcelType
    );
}
