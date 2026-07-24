package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.request.*;
import com.parcelbox.backend.dto.response.*;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/customer")
@RequiredArgsConstructor
@Tag(name = "Customer", description = "Customer portal endpoints")
@SecurityRequirement(name = "bearerAuth")
public class CustomerController {

    private final ShipmentService shipmentService;
    private final PricingService pricingService;
    private final AuthService authService;

    @GetMapping("/{customerId}/shipments")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Get customer shipments")
    public ApiResponse<PageResponse<ShipmentResponse>> getMyShipments(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.ok(shipmentService.getCustomerShipments(customerId, page, size));
    }

    @PostMapping("/shipments")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Create shipment booking")
    public ApiResponse<ShipmentResponse> createShipment(@Valid @RequestBody CreateShipmentRequest request) {
        return ApiResponse.created("Shipment booked successfully", shipmentService.createShipment(request));
    }

    @GetMapping("/shipments/{id}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Get shipment detail")
    public ApiResponse<ShipmentResponse> getShipment(@PathVariable Long id) {
        return ApiResponse.ok(shipmentService.getShipmentById(id));
    }

    @PostMapping("/quote")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Get shipping quote")
    public ApiResponse<QuoteResponse> getQuote(@Valid @RequestBody QuoteRequest request) {
        return ApiResponse.ok(pricingService.calculateQuote(request));
    }

    @PutMapping("/profile/{userId}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('ADMIN')")
    @Operation(summary = "Update customer profile")
    public ApiResponse<AuthResponse> updateProfile(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateProfileRequest request) {
        return ApiResponse.ok("Profile updated successfully", authService.updateProfile(userId, request));
    }
}
