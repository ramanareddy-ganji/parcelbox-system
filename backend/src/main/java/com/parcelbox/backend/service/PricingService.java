package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.request.QuoteRequest;
import com.parcelbox.backend.dto.response.QuoteResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PricingService {

    private final PricingRepository pricingRepository;
    private final CountryRepository countryRepository;

    public QuoteResponse calculateQuote(QuoteRequest request) {
        Country country = countryRepository.findById(request.getCountryId())
            .orElseThrow(() -> new ResourceNotFoundException("Country", request.getCountryId()));

        BigDecimal chargeableWeight = calculateChargeableWeight(
            request.getWeight(),
            request.getLength(), request.getWidth(), request.getHeight()
        );

        List<Pricing> pricingList = pricingRepository.findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(
            country.getId(), request.getServiceType(), request.getParcelType()
        );

        if (pricingList.isEmpty()) {
            // Fallback to any pricing for this country+service
            pricingList = pricingRepository.findByCountryIdAndIsActiveTrue(country.getId());
        }

        Pricing pricing = pricingList.stream()
            .filter(p -> chargeableWeight.compareTo(p.getWeightMin()) >= 0
                      && chargeableWeight.compareTo(p.getWeightMax()) <= 0)
            .findFirst()
            .orElse(pricingList.isEmpty() ? null : pricingList.get(pricingList.size() - 1));

        if (pricing == null) {
            throw new BusinessException("Pricing not available for the selected combination. Please contact us.");
        }

        BigDecimal basePrice = pricing.getBasePrice();
        BigDecimal extraWeight = chargeableWeight.subtract(pricing.getWeightMin()).max(BigDecimal.ZERO);
        BigDecimal weightCharge = extraWeight.multiply(pricing.getPerKgPrice());
        BigDecimal subtotal = basePrice.add(weightCharge);

        BigDecimal fuelSurcharge = subtotal.multiply(
            pricing.getFuelSurchargePercent().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP)
        );

        BigDecimal insuranceCharge = BigDecimal.ZERO;
        if (Boolean.TRUE.equals(request.getInsuranceRequired()) && request.getDeclaredValue() != null) {
            insuranceCharge = request.getDeclaredValue().multiply(BigDecimal.valueOf(0.02));
        }

        BigDecimal taxableAmount = subtotal.add(fuelSurcharge).add(insuranceCharge);
        BigDecimal tax = taxableAmount.multiply(
            pricing.getTaxPercent().divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_UP)
        );

        BigDecimal total = taxableAmount.add(tax);

        return QuoteResponse.builder()
            .countryId(country.getId())
            .countryName(country.getName())
            .serviceType(request.getServiceType().name())
            .parcelType(request.getParcelType())
            .weight(request.getWeight())
            .chargeableWeight(chargeableWeight.setScale(2, RoundingMode.HALF_UP))
            .basePrice(basePrice.add(weightCharge).setScale(2, RoundingMode.HALF_UP))
            .fuelSurcharge(fuelSurcharge.setScale(2, RoundingMode.HALF_UP))
            .insuranceCharge(insuranceCharge.setScale(2, RoundingMode.HALF_UP))
            .taxAmount(tax.setScale(2, RoundingMode.HALF_UP))
            .totalPrice(total.setScale(2, RoundingMode.HALF_UP))
            .currency("INR")
            .estimatedDaysMin(country.getDeliveryDaysMin())
            .estimatedDaysMax(country.getDeliveryDaysMax())
            .build();
    }

    private BigDecimal calculateChargeableWeight(BigDecimal actual,
            BigDecimal length, BigDecimal width, BigDecimal height) {
        if (length != null && width != null && height != null) {
            BigDecimal volumetric = length.multiply(width).multiply(height)
                .divide(BigDecimal.valueOf(5000), 4, RoundingMode.HALF_UP);
            return actual.max(volumetric);
        }
        return actual;
    }
}
