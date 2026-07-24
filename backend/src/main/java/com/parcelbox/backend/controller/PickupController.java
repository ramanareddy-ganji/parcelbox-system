package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.entity.PickupRequest;
import com.parcelbox.backend.service.PickupService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/pickups")
@RequiredArgsConstructor
@Tag(name = "Pickups", description = "Pickup management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class PickupController {

    private final PickupService pickupService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all pickups")
    public ApiResponse<Page<PickupRequest>> all(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return ApiResponse.ok(pickupService.getAllPickups(page, size, status));
    }

    @GetMapping("/today")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get today's pickups")
    public ApiResponse<List<PickupRequest>> today() {
        return ApiResponse.ok(pickupService.getTodayPickups());
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Get customer pickups")
    public ApiResponse<Page<PickupRequest>> customerPickups(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.ok(pickupService.getCustomerPickups(customerId, page, size));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    public ApiResponse<PickupRequest> get(@PathVariable Long id) {
        return ApiResponse.ok(pickupService.getPickupById(id));
    }

    @PutMapping("/{id}/confirm")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Confirm a pickup")
    public ApiResponse<PickupRequest> confirm(@PathVariable Long id) {
        return ApiResponse.ok(pickupService.confirmPickup(id));
    }

    @PutMapping("/{id}/assign-driver")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Assign driver to pickup")
    public ApiResponse<PickupRequest> assignDriver(@PathVariable Long id, @RequestParam Long driverId) {
        return ApiResponse.ok(pickupService.assignDriver(id, driverId));
    }

    @PutMapping("/{id}/reschedule")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Reschedule a pickup")
    public ApiResponse<PickupRequest> reschedule(
            @PathVariable Long id,
            @RequestParam String newDate,
            @RequestParam(required = false) String timeSlot) {
        return ApiResponse.ok(pickupService.reschedule(id, LocalDate.parse(newDate), timeSlot));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Cancel a pickup")
    public ApiResponse<PickupRequest> cancel(@PathVariable Long id,
                                              @RequestParam(required = false) String reason) {
        return ApiResponse.ok(pickupService.cancelPickup(id, reason));
    }

    @PutMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Mark pickup as completed")
    public ApiResponse<PickupRequest> complete(@PathVariable Long id) {
        return ApiResponse.ok(pickupService.completePickup(id));
    }
}
