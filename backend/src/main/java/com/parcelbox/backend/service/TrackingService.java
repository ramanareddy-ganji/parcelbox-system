package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.response.TrackingResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TrackingService {

    private final ShipmentRepository shipmentRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final UserRepository userRepository;

    public TrackingResponse trackShipment(String shipmentNumber) {
        Shipment shipment = shipmentRepository.findByShipmentNumberAndIsDeletedFalse(shipmentNumber)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Shipment not found with tracking number: " + shipmentNumber));

        List<TrackingHistory> history = trackingHistoryRepository
            .findByShipmentIdOrderByCreatedAtDesc(shipment.getId());

        List<TrackingResponse.TrackingEventResponse> timeline = history.stream()
            .map(h -> TrackingResponse.TrackingEventResponse.builder()
                .status(h.getStatus().name())
                .location(h.getLocation())
                .description(h.getDescription())
                .timestamp(h.getCreatedAt())
                .build())
            .collect(Collectors.toList());

        String currentLocation = history.isEmpty() ? "Guntur, India" : history.get(0).getLocation();

        return TrackingResponse.builder()
            .shipmentNumber(shipment.getShipmentNumber())
            .status(shipment.getStatus().name())
            .currentLocation(currentLocation)
            .estimatedDelivery(shipment.getEstimatedDelivery())
            .actualDelivery(shipment.getActualDelivery())
            .recipientName(shipment.getRecipientName())
            .recipientCity(shipment.getRecipientCity())
            .destinationCountry(shipment.getDestinationCountry().getName())
            .weight(shipment.getWeight())
            .serviceType(shipment.getServiceType().name())
            .parcelType(shipment.getParcelType())
            .courierPartner(shipment.getCourierPartner() != null ?
                shipment.getCourierPartner().getName() : null)
            .courierTrackingNumber(shipment.getCourierTrackingNumber())
            .timeline(timeline)
            .build();
    }

    @Transactional
    public void addTrackingEvent(Long shipmentId, Shipment.ShipmentStatus status,
                                  String location, String description, Long updatedByUserId) {
        Shipment shipment = shipmentRepository.findById(shipmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", shipmentId));

        User updatedBy = updatedByUserId != null ?
            userRepository.findById(updatedByUserId).orElse(null) : null;

        TrackingHistory event = TrackingHistory.builder()
            .shipment(shipment)
            .status(status)
            .location(location)
            .description(description)
            .updatedBy(updatedBy)
            .build();
        trackingHistoryRepository.save(event);

        shipment.setStatus(status);
        shipmentRepository.save(shipment);
    }
}
