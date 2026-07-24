package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.request.CreateShipmentRequest;
import com.parcelbox.backend.dto.response.*;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import com.parcelbox.backend.entity.PickupRequest;
import com.parcelbox.backend.util.NumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.lang.Nullable;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShipmentService {

    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final CountryRepository countryRepository;
    private final CourierPartnerRepository courierPartnerRepository;
    private final TrackingHistoryRepository trackingHistoryRepository;
    private final PickupRequestRepository pickupRequestRepository;
    private final PricingService pricingService;
    private final NotificationService notificationService;

    @Transactional
    public ShipmentResponse createShipment(CreateShipmentRequest request) {
        Customer customer = customerRepository.findById(request.getCustomerId())
            .orElseThrow(() -> new ResourceNotFoundException("Customer", request.getCustomerId()));
        Country country = countryRepository.findById(request.getDestinationCountryId())
            .orElseThrow(() -> new ResourceNotFoundException("Country", request.getDestinationCountryId()));

        CourierPartner partner = null;
        if (request.getCourierPartnerId() != null) {
            partner = courierPartnerRepository.findById(request.getCourierPartnerId()).orElse(null);
        }

        // Calculate pricing
        BigDecimal vol = null;
        BigDecimal effectiveWeight = request.getWeight() != null ? request.getWeight() : BigDecimal.ZERO;
        BigDecimal chargeableWeight = effectiveWeight;
        if (request.getLength() != null && request.getWidth() != null && request.getHeight() != null) {
            vol = request.getLength().multiply(request.getWidth()).multiply(request.getHeight())
                .divide(BigDecimal.valueOf(5000), 2, RoundingMode.HALF_UP);
            chargeableWeight = effectiveWeight.max(vol);
        }

        String shipmentNumber = NumberGenerator.generateShipmentNumber();
        Shipment.ShipmentStatus initialStatus = Shipment.ShipmentStatus.PENDING;
        LocalDate estimatedDelivery = request.getPickupDate() != null ?
            request.getPickupDate().plusDays(country.getDeliveryDaysMax()) :
            LocalDate.now().plusDays(country.getDeliveryDaysMax() + 1);

        Shipment shipment = Shipment.builder()
            .shipmentNumber(shipmentNumber)
            .customer(customer)
            .courierPartner(partner)
            .destinationCountry(country)
            .recipientName(request.getRecipientName())
            .recipientPhone(request.getRecipientPhone())
            .recipientEmail(request.getRecipientEmail())
            .recipientAddress(request.getRecipientAddress())
            .recipientCity(request.getRecipientCity())
            .recipientState(request.getRecipientState())
            .recipientPostalCode(request.getRecipientPostalCode())
            .serviceType(request.getServiceType() != null ? request.getServiceType() : com.parcelbox.backend.entity.Pricing.ServiceType.ECONOMY)
            .parcelType(request.getParcelType())
            .description(request.getDescription())
            .weight(effectiveWeight)
            .length(request.getLength())
            .width(request.getWidth())
            .height(request.getHeight())
            .volumetricWeight(vol)
            .chargeableWeight(chargeableWeight)
            .declaredValue(request.getDeclaredValue())
            .currency("INR")
            .status(initialStatus)
            .pickupDate(request.getPickupDate())
            .estimatedDelivery(estimatedDelivery)
            .courierTrackingNumber(request.getCourierTrackingNumber())
            .specialInstructions(request.getSpecialInstructions())
            .paymentMethod(request.getPaymentMethod())
            .isDeleted(false)
            .build();
        shipment = shipmentRepository.save(shipment);

        // Add initial tracking event
        TrackingHistory event = TrackingHistory.builder()
            .shipment(shipment)
            .status(initialStatus)
            .location("Guntur, India")
            .description("Shipment created and waiting for pickup")
            .build();
        trackingHistoryRepository.save(event);

        // Update customer stats
        customer.setTotalShipments(customer.getTotalShipments() + 1);
        customerRepository.save(customer);

        log.info("Shipment created: {}", shipmentNumber);
        return toResponse(shipment);
    }

    public PageResponse<ShipmentResponse> getAllShipments(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Shipment> shipmentPage;
        if (search != null && !search.isBlank()) {
            shipmentPage = shipmentRepository.searchShipments(search, pageable);
        } else {
            shipmentPage = shipmentRepository.findByIsDeletedFalse(pageable);
        }
        return PageResponse.from(shipmentPage.map(this::toResponse));
    }

    public PageResponse<ShipmentResponse> getCustomerShipments(Long customerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Shipment> shipmentPage = shipmentRepository.findByCustomerIdAndIsDeletedFalse(customerId, pageable);
        return PageResponse.from(shipmentPage.map(this::toResponse));
    }

    public ShipmentResponse getShipmentById(Long id) {
        Shipment s = shipmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", id));
        return toResponse(s);
    }

    @Transactional
    public ShipmentResponse updateShipmentStatus(Long id, String status, String location,
                                                   String description, Long updatedByUserId,
                                                   @Nullable String pickupPersonName,
                                                   @Nullable String pickupPersonPhone) {
        Shipment s = shipmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", id));
        Shipment.ShipmentStatus newStatus = Shipment.ShipmentStatus.valueOf(status);
        s.setStatus(newStatus);
        if (newStatus == Shipment.ShipmentStatus.DELIVERED) {
            s.setActualDelivery(LocalDateTime.now());
        }
        if (newStatus == Shipment.ShipmentStatus.PICKUP_SCHEDULED) {
            if (pickupPersonName != null && !pickupPersonName.isBlank()) {
                s.setPickupPersonName(pickupPersonName);
            }
            if (pickupPersonPhone != null && !pickupPersonPhone.isBlank()) {
                s.setPickupPersonPhone(pickupPersonPhone);
            }
            // Propagate pickup person details to the linked PickupRequest (if any)
            if (s.getPickupRequest() != null) {
                PickupRequest pr = s.getPickupRequest();
                if (pickupPersonName != null && !pickupPersonName.isBlank()) {
                    pr.setPickupPersonName(pickupPersonName);
                }
                if (pickupPersonPhone != null && !pickupPersonPhone.isBlank()) {
                    pr.setPickupPersonPhone(pickupPersonPhone);
                }
                pickupRequestRepository.save(pr);
            }
        }
        shipmentRepository.save(s);

        TrackingHistory event = TrackingHistory.builder()
            .shipment(s)
            .status(newStatus)
            .location(location != null ? location : "In Transit")
            .description(description != null ? description : "Status updated to " + newStatus.name())
            .build();
        trackingHistoryRepository.save(event);

        if (newStatus == Shipment.ShipmentStatus.PICKUP_SCHEDULED) {
            notificationService.sendPickupScheduledNotification(s);
        }

        return toResponse(s);
    }

    @Transactional
    public void deleteShipment(Long id) {
        Shipment s = shipmentRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Shipment", id));
        s.setIsDeleted(true);
        shipmentRepository.save(s);
    }

    public ShipmentResponse toResponse(Shipment s) {
        return ShipmentResponse.builder()
            .id(s.getId())
            .shipmentNumber(s.getShipmentNumber())
            .customerName(s.getCustomer().getUser().getFirstName() + " " + s.getCustomer().getUser().getLastName())
            .customerCode(s.getCustomer().getCustomerCode())
            .customerId(s.getCustomer().getId())
            .destinationCountry(s.getDestinationCountry().getName())
            .destinationCountryCode(s.getDestinationCountry().getCode())
            .destinationCountryFlag(s.getDestinationCountry().getFlagEmoji())
            .courierPartner(s.getCourierPartner() != null ? s.getCourierPartner().getName() : null)
            .recipientName(s.getRecipientName())
            .recipientPhone(s.getRecipientPhone())
            .recipientAddress(s.getRecipientAddress())
            .recipientCity(s.getRecipientCity())
            .serviceType(s.getServiceType().name())
            .parcelType(s.getParcelType())
            .weight(s.getWeight())
            .totalPrice(s.getTotalPrice())
            .currency(s.getCurrency())
            .status(s.getStatus().name())
            .paymentStatus(s.getPaymentStatus().name())
            .pickupDate(s.getPickupDate() != null ? s.getPickupDate().toString() : null)
            .estimatedDelivery(s.getEstimatedDelivery() != null ? s.getEstimatedDelivery().toString() : null)
            .courierTrackingNumber(s.getCourierTrackingNumber())
            .pickupPersonName(s.getPickupPersonName())
            .pickupPersonPhone(s.getPickupPersonPhone())
            .createdAt(s.getCreatedAt())
            .build();
    }
}
