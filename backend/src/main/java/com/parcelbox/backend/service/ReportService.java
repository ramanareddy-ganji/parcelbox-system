package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportService {

    private final ShipmentRepository shipmentRepository;
    private final PaymentRepository paymentRepository;
    private final CustomerRepository customerRepository;
    private final PickupRequestRepository pickupRequestRepository;

    public byte[] generateShipmentsExcel(LocalDateTime from, LocalDateTime to) throws Exception {
        List<Shipment> shipments = shipmentRepository.findByCreatedAtBetweenAndIsDeletedFalse(from, to);
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Shipments");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);
            headerStyle.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            String[] headers = {"#", "Shipment No", "Customer", "Destination", "Service",
                "Weight(kg)", "Total (₹)", "Status", "Payment", "Created"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(i, 5000);
            }

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MM-yyyy");
            int rowNum = 1;
            for (Shipment s : shipments) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(rowNum - 1);
                row.createCell(1).setCellValue(s.getShipmentNumber());
                row.createCell(2).setCellValue(
                    s.getCustomer().getUser().getFirstName() + " " + s.getCustomer().getUser().getLastName());
                row.createCell(3).setCellValue(s.getDestinationCountry().getName());
                row.createCell(4).setCellValue(s.getServiceType().name());
                row.createCell(5).setCellValue(s.getWeight().doubleValue());
                row.createCell(6).setCellValue(s.getTotalPrice() != null ? s.getTotalPrice().doubleValue() : 0);
                row.createCell(7).setCellValue(s.getStatus().name());
                row.createCell(8).setCellValue(s.getPaymentStatus().name());
                row.createCell(9).setCellValue(s.getCreatedAt() != null ? s.getCreatedAt().format(fmt) : "");
            }

            // Summary sheet
            Sheet summarySheet = workbook.createSheet("Summary");
            summarySheet.createRow(0).createCell(0).setCellValue("Total Shipments");
            summarySheet.getRow(0).createCell(1).setCellValue(shipments.size());
            BigDecimal totalRevenue = shipments.stream()
                .filter(s -> s.getTotalPrice() != null)
                .map(Shipment::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            summarySheet.createRow(1).createCell(0).setCellValue("Total Revenue (₹)");
            summarySheet.getRow(1).createCell(1).setCellValue(totalRevenue.doubleValue());

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    public byte[] generatePaymentsExcel(LocalDateTime from, LocalDateTime to) throws Exception {
        List<Payment> payments = paymentRepository.findByCreatedAtBetween(from, to);
        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Payments");

            CellStyle hs = workbook.createCellStyle();
            Font f = workbook.createFont();
            f.setBold(true);
            hs.setFont(f);

            String[] headers = {"#", "Reference", "Customer", "Amount (₹)", "Method", "Status", "Paid At"};
            Row headerRow = sheet.createRow(0);
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(hs);
                sheet.setColumnWidth(i, 5500);
            }

            DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm");
            int rowNum = 1;
            for (Payment p : payments) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(rowNum - 1);
                row.createCell(1).setCellValue(p.getPaymentReference());
                row.createCell(2).setCellValue(
                    p.getCustomer().getUser().getFirstName() + " " + p.getCustomer().getUser().getLastName());
                row.createCell(3).setCellValue(p.getAmount().doubleValue());
                row.createCell(4).setCellValue(p.getPaymentMethod().name());
                row.createCell(5).setCellValue(p.getStatus().name());
                row.createCell(6).setCellValue(p.getPaidAt() != null ? p.getPaidAt().format(fmt) : "");
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    public Map<String, Object> getAnalyticsSummary(LocalDateTime from, LocalDateTime to) {
        long totalShipments = shipmentRepository.countByCreatedAtBetweenAndIsDeletedFalse(from, to);
        BigDecimal totalRevenue = paymentRepository.sumPaidBetween(from, to);
        long totalCustomers = customerRepository.count();
        long pendingPickups = pickupRequestRepository.countByStatus(PickupRequest.PickupStatus.PENDING);

        return Map.of(
            "totalShipments", totalShipments,
            "totalRevenue", totalRevenue != null ? totalRevenue : BigDecimal.ZERO,
            "totalCustomers", totalCustomers,
            "pendingPickups", pendingPickups,
            "fromDate", from.toString(),
            "toDate", to.toString()
        );
    }
}
