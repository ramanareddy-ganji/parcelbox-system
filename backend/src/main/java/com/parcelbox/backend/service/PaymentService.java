package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import com.parcelbox.backend.util.NumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final ShipmentRepository shipmentRepository;
    private final CustomerRepository customerRepository;
    private final NotificationService notificationService;

    @Transactional
    public Payment initiatePayment(Long customerId, Long shipmentId,
                                    BigDecimal amount, Payment.PaymentMethod method) {
        Customer customer = customerRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer", customerId));
        Shipment shipment = shipmentId != null ?
            shipmentRepository.findById(shipmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Shipment", shipmentId)) : null;

        Payment payment = Payment.builder()
            .paymentReference(NumberGenerator.generatePaymentReference())
            .customer(customer)
            .shipment(shipment)
            .amount(amount)
            .currency("INR")
            .paymentMethod(method)
            .status(Payment.PaymentStatus.INITIATED)
            .build();

        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment confirmPayment(String paymentReference, String gatewayPaymentId,
                                   String gatewaySignature, String gatewayOrderId) {
        Payment payment = paymentRepository.findByPaymentReference(paymentReference)
            .orElseThrow(() -> new ResourceNotFoundException("Payment", "paymentReference", paymentReference));

        payment.setGatewayPaymentId(gatewayPaymentId);
        payment.setGatewaySignature(gatewaySignature);
        payment.setGatewayOrderId(gatewayOrderId);
        payment.setStatus(Payment.PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());

        // Update shipment payment status
        if (payment.getShipment() != null) {
            Shipment s = payment.getShipment();
            s.setPaymentStatus(Shipment.PaymentStatus.PAID);
            s.setPaymentReference(paymentReference);
            shipmentRepository.save(s);
        }
        // Update customer totals
        Customer c = payment.getCustomer();
        c.setTotalSpent(c.getTotalSpent().add(payment.getAmount()));
        customerRepository.save(c);

        paymentRepository.save(payment);
        notificationService.sendPaymentNotification(payment);
        return payment;
    }

    @Transactional
    public Payment recordCashPayment(Long customerId, Long shipmentId, BigDecimal amount, String notes) {
        Payment payment = initiatePayment(customerId, shipmentId, amount, Payment.PaymentMethod.CASH);
        payment.setStatus(Payment.PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        payment.setNotes(notes);
        if (payment.getShipment() != null) {
            Shipment s = payment.getShipment();
            s.setPaymentStatus(Shipment.PaymentStatus.PAID);
            shipmentRepository.save(s);
        }
        return paymentRepository.save(payment);
    }

    @Transactional
    public Payment initiateRefund(Long paymentId, BigDecimal refundAmount, String reason) {
        Payment payment = paymentRepository.findById(paymentId)
            .orElseThrow(() -> new ResourceNotFoundException("Payment", paymentId));
        if (payment.getStatus() != Payment.PaymentStatus.PAID) {
            throw new BusinessException("Only PAID payments can be refunded");
        }
        payment.setRefundAmount(refundAmount);
        payment.setRefundedAt(LocalDateTime.now());
        payment.setRefundReference(NumberGenerator.generatePaymentReference());
        payment.setNotes((payment.getNotes() != null ? payment.getNotes() + " | " : "") + "Refund: " + reason);
        if (refundAmount.compareTo(payment.getAmount()) >= 0) {
            payment.setStatus(Payment.PaymentStatus.REFUNDED);
            if (payment.getShipment() != null) {
                payment.getShipment().setPaymentStatus(Shipment.PaymentStatus.REFUNDED);
                shipmentRepository.save(payment.getShipment());
            }
        } else {
            payment.setStatus(Payment.PaymentStatus.PARTIALLY_REFUNDED);
        }
        return paymentRepository.save(payment);
    }

    public Page<Payment> getCustomerPayments(Long customerId, int page, int size) {
        return paymentRepository.findByCustomerIdOrderByCreatedAtDesc(
            customerId, PageRequest.of(page, size));
    }

    public Page<Payment> getAllPayments(int page, int size, String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return paymentRepository.findByStatus(Payment.PaymentStatus.valueOf(status), pageable);
        }
        return paymentRepository.findAll(pageable);
    }

    public BigDecimal getTotalRevenue() {
        return paymentRepository.sumByStatus(Payment.PaymentStatus.PAID);
    }
}
