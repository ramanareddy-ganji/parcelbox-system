package com.parcelbox.backend.util;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

public class NumberGenerator {

    private static final AtomicLong shipmentCounter = new AtomicLong(1000);
    private static final AtomicLong pickupCounter = new AtomicLong(1000);
    private static final AtomicLong customerCounter = new AtomicLong(1000);
    private static final AtomicLong paymentCounter = new AtomicLong(1000);

    public static String generateShipmentNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        return "PBX-" + date + "-" + shipmentCounter.getAndIncrement();
    }

    public static String generatePickupRequestNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        return "PKP-" + date + "-" + pickupCounter.getAndIncrement();
    }

    public static String generateCustomerCode() {
        return "CUST-" + String.format("%06d", customerCounter.getAndIncrement());
    }

    public static String generatePaymentReference() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        return "PAY-" + date + "-" + paymentCounter.getAndIncrement();
    }
}
