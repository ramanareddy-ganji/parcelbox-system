package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.entity.Payment;
import com.parcelbox.backend.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Payment management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Initiate a payment")
    public ApiResponse<Payment> initiate(
            @RequestParam Long customerId,
            @RequestParam(required = false) Long shipmentId,
            @RequestParam BigDecimal amount,
            @RequestParam Payment.PaymentMethod method) {
        return ApiResponse.ok(paymentService.initiatePayment(customerId, shipmentId, amount, method));
    }

    @PostMapping("/confirm")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Confirm payment after gateway callback")
    public ApiResponse<Payment> confirm(
            @RequestParam String paymentReference,
            @RequestParam(required = false) String gatewayPaymentId,
            @RequestParam(required = false) String gatewaySignature,
            @RequestParam(required = false) String gatewayOrderId) {
        return ApiResponse.ok(paymentService.confirmPayment(
            paymentReference, gatewayPaymentId, gatewaySignature, gatewayOrderId));
    }

    @PostMapping("/cash")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Record a cash payment")
    public ApiResponse<Payment> cash(
            @RequestParam Long customerId,
            @RequestParam(required = false) Long shipmentId,
            @RequestParam BigDecimal amount,
            @RequestParam(required = false) String notes) {
        return ApiResponse.ok(paymentService.recordCashPayment(customerId, shipmentId, amount, notes));
    }

    @PostMapping("/{id}/refund")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Initiate a refund")
    public ApiResponse<Payment> refund(
            @PathVariable Long id,
            @RequestParam BigDecimal refundAmount,
            @RequestParam(required = false) String reason) {
        return ApiResponse.ok(paymentService.initiateRefund(id, refundAmount, reason));
    }

    @GetMapping("/customer/{customerId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Get customer payment history")
    public ApiResponse<Page<Payment>> customerPayments(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(paymentService.getCustomerPayments(customerId, page, size));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all payments (admin)")
    public ApiResponse<Page<Payment>> allPayments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        return ApiResponse.ok(paymentService.getAllPayments(page, size, status));
    }
}
