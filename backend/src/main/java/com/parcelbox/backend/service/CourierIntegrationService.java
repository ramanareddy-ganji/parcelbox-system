package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CourierIntegrationService {

    private final CourierPartnerRepository courierPartnerRepository;
    private final CourierPartnerConfigRepository courierPartnerConfigRepository;
    private final ShipmentRepository shipmentRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;

    @Cacheable("couriers")
    public List<CourierPartner> getActivePartners() {
        return courierPartnerRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    public CourierPartner getPartner(Long id) {
        return courierPartnerRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("CourierPartner", id));
    }

    @Transactional
    @CacheEvict(value = "couriers", allEntries = true)
    public CourierPartner savePartner(CourierPartner partner) {
        return courierPartnerRepository.save(partner);
    }

    public CourierPartnerConfig getConfig(Long partnerId) {
        return courierPartnerConfigRepository.findByCourierPartnerId(partnerId)
            .orElseThrow(() -> new ResourceNotFoundException("CourierPartnerConfig", partnerId));
    }

    @Transactional
    public CourierPartnerConfig saveConfig(CourierPartnerConfig config) {
        return courierPartnerConfigRepository.save(config);
    }

    /**
     * Sync tracking from courier partner API (stub — real integration per partner).
     * In production, each partner would have its own adapter implementing a CourierAdapter interface.
     */
    @Transactional
    public String syncTracking(Long shipmentId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", shipmentId));
        if (shipment.getCourierPartner() == null || shipment.getCourierTrackingNumber() == null) {
            return "No courier partner or tracking number assigned";
        }
        CourierPartnerConfig config;
        try {
            config = getConfig(shipment.getCourierPartner().getId());
        } catch (ResourceNotFoundException e) {
            return "No API config for " + shipment.getCourierPartner().getName();
        }
        if (!config.getIsEnabled()) {
            return "Courier API integration not enabled for " + shipment.getCourierPartner().getName();
        }
        // TODO: real HTTP call per partner using config.getApiKey(), config.getApiBaseUrl()
        log.info("Tracking sync stub for shipment {} via {}", shipmentId,
            shipment.getCourierPartner().getCode());
        return "Tracking sync triggered for " + shipment.getCourierTrackingNumber();
    }

    /**
     * Create shipment label via partner API (stub).
     */
    public String createShipmentLabel(Long shipmentId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", shipmentId));
        if (shipment.getCourierPartner() == null) {
            return "No courier partner assigned";
        }
        // TODO: call partner API and return label URL/PDF
        log.info("Label creation stub for shipment {} via {}", shipmentId,
            shipment.getCourierPartner().getCode());
        return "Label generation triggered for " + shipment.getShipmentNumber();
    }

    public Page<CourierPartner> getAllPartners(int page, int size) {
        return courierPartnerRepository.findAll(
            PageRequest.of(page, size, Sort.by("displayOrder").ascending()));
    }
}
