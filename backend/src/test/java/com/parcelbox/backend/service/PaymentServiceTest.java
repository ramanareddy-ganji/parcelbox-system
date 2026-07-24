package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import com.parcelbox.backend.util.NumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("PaymentService Unit Tests")
class PaymentServiceTest {

    @Mock private PaymentRepository paymentRepository;
    @Mock private ShipmentRepository shipmentRepository;
    @Mock private CustomerRepository customerRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private PaymentService paymentService;

    private Customer customer;
    private Shipment shipment;
    private Payment payment;

    @BeforeEach
    void setUp() {
        User user = User.builder()
            .id(1L).firstName("John").lastName("Doe").email("john@example.com")
            .build();
        Customer c = Customer.builder()
            .id(1L).customerCode("PBX001").totalSpent(BigDecimal.ZERO)
            .user(user).totalShipments(0)
            .build();
        this.customer = c;

        Country country = new Country();
        country.setId(1L);
        country.setName("United States");

        shipment = Shipment.builder()
            .id(1L)
            .shipmentNumber("PBXTEST001")
            .customer(c)
            .destinationCountry(country)
            .totalPrice(BigDecimal.valueOf(2500))
            .paymentStatus(Shipment.PaymentStatus.PENDING)
            .status(Shipment.ShipmentStatus.PENDING)
            .weight(BigDecimal.ONE)
            .recipientName("Test Recipient")
            .recipientPhone("1234567890")
            .recipientAddress("123 Main St")
            .recipientCity("New York")
            .serviceType(Pricing.ServiceType.EXPRESS)
            .parcelType("PARCEL")
            .isDeleted(false)
            .build();

        payment = Payment.builder()
            .id(1L)
            .paymentReference("PAY-TEST-001")
            .customer(customer)
            .shipment(shipment)
            .amount(BigDecimal.valueOf(2500))
            .paymentMethod(Payment.PaymentMethod.RAZORPAY)
            .status(Payment.PaymentStatus.INITIATED)
            .build();
    }

    @Test
    @DisplayName("Should initiate a payment successfully")
    void shouldInitiatePayment() {
        when(customerRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(shipmentRepository.findById(1L)).thenReturn(Optional.of(shipment));
        when(paymentRepository.save(any(Payment.class))).thenReturn(payment);

        Payment result = paymentService.initiatePayment(1L, 1L, BigDecimal.valueOf(2500), Payment.PaymentMethod.RAZORPAY);

        assertThat(result).isNotNull();
        assertThat(result.getStatus()).isEqualTo(Payment.PaymentStatus.INITIATED);
        verify(paymentRepository, times(1)).save(any(Payment.class));
    }

    @Test
    @DisplayName("Should confirm payment and update shipment status")
    void shouldConfirmPayment() {
        payment.setStatus(Payment.PaymentStatus.INITIATED);
        when(paymentRepository.findByPaymentReference("PAY-TEST-001")).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(shipmentRepository.save(any(Shipment.class))).thenReturn(shipment);
        when(customerRepository.save(any(Customer.class))).thenReturn(customer);
        doNothing().when(notificationService).sendPaymentNotification(any());

        Payment result = paymentService.confirmPayment("PAY-TEST-001", "pay_123", "sig_abc", "order_xyz");

        assertThat(result.getStatus()).isEqualTo(Payment.PaymentStatus.PAID);
        assertThat(result.getPaidAt()).isNotNull();
    }

    @Test
    @DisplayName("Should throw when initiating payment for unknown customer")
    void shouldThrowForUnknownCustomer() {
        when(customerRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() ->
            paymentService.initiatePayment(99L, null, BigDecimal.TEN, Payment.PaymentMethod.CASH))
            .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    @DisplayName("Should initiate refund correctly")
    void shouldInitiateRefund() {
        payment.setStatus(Payment.PaymentStatus.PAID);
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(payment));
        when(paymentRepository.save(any(Payment.class))).thenAnswer(inv -> inv.getArgument(0));
        when(shipmentRepository.save(any(Shipment.class))).thenReturn(shipment);

        Payment result = paymentService.initiateRefund(1L, BigDecimal.valueOf(2500), "Customer request");

        assertThat(result.getStatus()).isEqualTo(Payment.PaymentStatus.REFUNDED);
        assertThat(result.getRefundAmount()).isEqualByComparingTo(BigDecimal.valueOf(2500));
    }
}
