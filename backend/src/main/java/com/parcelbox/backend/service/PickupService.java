package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PickupService {

    private final PickupRequestRepository pickupRequestRepository;
    private final CustomerRepository customerRepository;
    private final AddressRepository addressRepository;
    private final CountryRepository countryRepository;
    private final DriverRepository driverRepository;
    private final NotificationService notificationService;

    public Page<PickupRequest> getAllPickups(int page, int size, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return pickupRequestRepository.findByStatus(
                PickupRequest.PickupStatus.valueOf(status), pageable);
        }
        return pickupRequestRepository.findAll(pageable);
    }

    public Page<PickupRequest> getCustomerPickups(Long customerId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return pickupRequestRepository.findByCustomerId(customerId, pageable);
    }

    public PickupRequest getPickupById(Long id) {
        return pickupRequestRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("PickupRequest", id));
    }

    @Transactional
    public PickupRequest confirmPickup(Long id) {
        PickupRequest p = getPickupById(id);
        p.setStatus(PickupRequest.PickupStatus.CONFIRMED);
        PickupRequest saved = pickupRequestRepository.save(p);
        notificationService.sendPickupNotification(saved, "PICKUP_CONFIRMED");
        return saved;
    }

    @Transactional
    public PickupRequest assignDriver(Long pickupId, Long driverId) {
        PickupRequest p = getPickupById(pickupId);
        Driver driver = driverRepository.findById(driverId)
            .orElseThrow(() -> new ResourceNotFoundException("Driver", driverId));
        p.setDriver(driver);
        p.setStatus(PickupRequest.PickupStatus.ASSIGNED);
        p.setAssignedAt(java.time.LocalDateTime.now());
        driver.setStatus(Driver.DriverStatus.ON_DUTY);
        driverRepository.save(driver);
        return pickupRequestRepository.save(p);
    }

    @Transactional
    public PickupRequest reschedule(Long id, LocalDate newDate, String newTimeSlot) {
        PickupRequest p = getPickupById(id);
        if (p.getStatus() == PickupRequest.PickupStatus.COMPLETED
                || p.getStatus() == PickupRequest.PickupStatus.CANCELLED) {
            throw new com.parcelbox.backend.exception.BusinessException(
                "Cannot reschedule a " + p.getStatus() + " pickup");
        }
        p.setPickupDate(newDate);
        p.setPickupTimeSlot(newTimeSlot);
        p.setRescheduleCount(p.getRescheduleCount() == null ? 1 : p.getRescheduleCount() + 1);
        return pickupRequestRepository.save(p);
    }

    @Transactional
    public PickupRequest cancelPickup(Long id, String reason) {
        PickupRequest p = getPickupById(id);
        p.setStatus(PickupRequest.PickupStatus.CANCELLED);
        p.setCancelledReason(reason);
        return pickupRequestRepository.save(p);
    }

    @Transactional
    public PickupRequest completePickup(Long id) {
        PickupRequest p = getPickupById(id);
        p.setStatus(PickupRequest.PickupStatus.COMPLETED);
        if (p.getDriver() != null) {
            p.getDriver().setStatus(Driver.DriverStatus.AVAILABLE);
            p.getDriver().setTotalPickups(p.getDriver().getTotalPickups() + 1);
            driverRepository.save(p.getDriver());
        }
        return pickupRequestRepository.save(p);
    }

    public List<PickupRequest> getTodayPickups() {
        return pickupRequestRepository.findByPickupDateAndStatusNot(
            LocalDate.now(), PickupRequest.PickupStatus.CANCELLED);
    }
}
