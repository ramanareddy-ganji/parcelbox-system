package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.request.QuoteRequest;
import com.parcelbox.backend.dto.response.QuoteResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("PricingService Unit Tests")
class PricingServiceTest {

    @Mock private PricingRepository pricingRepository;
    @Mock private CountryRepository countryRepository;

    @InjectMocks
    private PricingService pricingService;

    private Country country;
    private Pricing pricing;

    @BeforeEach
    void setUp() {
        country = new Country();
        country.setId(1L);
        country.setName("United States");
        country.setCode("US");
        country.setDeliveryDaysMin(3);
        country.setDeliveryDaysMax(7);

        pricing = Pricing.builder()
            .id(1L)
            .country(country)
            .serviceType(Pricing.ServiceType.EXPRESS)
            .parcelType("PARCEL")
            .weightMin(BigDecimal.ZERO)
            .weightMax(BigDecimal.valueOf(5))
            .basePrice(BigDecimal.valueOf(2000))
            .perKgPrice(BigDecimal.valueOf(850))
            .fuelSurchargePercent(BigDecimal.valueOf(12))
            .taxPercent(BigDecimal.valueOf(18))
            .isActive(true)
            .build();
    }

    @Test
    @DisplayName("Should calculate quote correctly for 1kg parcel to US")
    void shouldCalculateQuoteForParcel() {
        when(countryRepository.findById(1L)).thenReturn(Optional.of(country));
        when(pricingRepository.findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(1L, Pricing.ServiceType.EXPRESS, "PARCEL"))
            .thenReturn(List.of(pricing));

        QuoteRequest req = new QuoteRequest();
        req.setCountryId(1L);
        req.setServiceType(Pricing.ServiceType.EXPRESS);
        req.setParcelType("PARCEL");
        req.setWeight(BigDecimal.ONE);
        req.setInsuranceRequired(false);

        QuoteResponse response = pricingService.calculateQuote(req);

        assertThat(response).isNotNull();
        assertThat(response.getCountryName()).isEqualTo("United States");
        assertThat(response.getChargeableWeight()).isEqualByComparingTo(BigDecimal.ONE);
        assertThat(response.getTotalPrice()).isGreaterThan(BigDecimal.ZERO);
    }

    @Test
    @DisplayName("Should throw BusinessException when no pricing found")
    void shouldThrowWhenNoPricing() {
        when(countryRepository.findById(1L)).thenReturn(Optional.of(country));
        when(pricingRepository.findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(any(), any(), any()))
            .thenReturn(Collections.emptyList());
        when(pricingRepository.findByCountryIdAndIsActiveTrue(any()))
            .thenReturn(Collections.emptyList());

        QuoteRequest req = new QuoteRequest();
        req.setCountryId(1L);
        req.setServiceType(Pricing.ServiceType.EXPRESS);
        req.setParcelType("PARCEL");
        req.setWeight(BigDecimal.ONE);

        assertThatThrownBy(() -> pricingService.calculateQuote(req))
            .isInstanceOf(BusinessException.class)
            .hasMessageContaining("Pricing not available");
    }

    @Test
    @DisplayName("Should use volumetric weight when greater than actual")
    void shouldUseVolumetricWeightWhenGreater() {
        when(countryRepository.findById(1L)).thenReturn(Optional.of(country));
        // Make a pricing slab that covers higher weight
        Pricing bigPricing = Pricing.builder()
            .id(2L)
            .country(country)
            .serviceType(Pricing.ServiceType.EXPRESS)
            .parcelType("PARCEL")
            .weightMin(BigDecimal.ZERO)
            .weightMax(BigDecimal.valueOf(100))
            .basePrice(BigDecimal.valueOf(2000))
            .perKgPrice(BigDecimal.valueOf(850))
            .fuelSurchargePercent(BigDecimal.valueOf(12))
            .taxPercent(BigDecimal.valueOf(18))
            .isActive(true)
            .build();
        when(pricingRepository.findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(any(), any(), any()))
            .thenReturn(List.of(bigPricing));

        QuoteRequest req = new QuoteRequest();
        req.setCountryId(1L);
        req.setServiceType(Pricing.ServiceType.EXPRESS);
        req.setParcelType("PARCEL");
        req.setWeight(BigDecimal.valueOf(1));  // actual 1kg
        req.setLength(BigDecimal.valueOf(50)); // vol = 50*50*50/5000 = 25kg
        req.setWidth(BigDecimal.valueOf(50));
        req.setHeight(BigDecimal.valueOf(50));

        QuoteResponse response = pricingService.calculateQuote(req);

        assertThat(response.getChargeableWeight()).isGreaterThan(BigDecimal.ONE);
    }

    @Test
    @DisplayName("Should calculate insurance charge when requested")
    void shouldCalculateInsurance() {
        when(countryRepository.findById(1L)).thenReturn(Optional.of(country));
        when(pricingRepository.findByCountryIdAndServiceTypeAndParcelTypeAndIsActiveTrue(any(), any(), any()))
            .thenReturn(List.of(pricing));

        QuoteRequest req = new QuoteRequest();
        req.setCountryId(1L);
        req.setServiceType(Pricing.ServiceType.EXPRESS);
        req.setParcelType("PARCEL");
        req.setWeight(BigDecimal.ONE);
        req.setInsuranceRequired(true);
        req.setDeclaredValue(BigDecimal.valueOf(10000));

        QuoteResponse response = pricingService.calculateQuote(req);

        // Insurance = 2% of 10000 = 200
        assertThat(response.getInsuranceCharge())
            .isEqualByComparingTo(BigDecimal.valueOf(200));
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException for unknown country")
    void shouldThrowForUnknownCountry() {
        when(countryRepository.findById(99L)).thenReturn(Optional.empty());

        QuoteRequest req = new QuoteRequest();
        req.setCountryId(99L);
        req.setServiceType(Pricing.ServiceType.EXPRESS);
        req.setParcelType("PARCEL");
        req.setWeight(BigDecimal.ONE);

        assertThatThrownBy(() -> pricingService.calculateQuote(req))
            .isInstanceOf(ResourceNotFoundException.class);
    }
}
