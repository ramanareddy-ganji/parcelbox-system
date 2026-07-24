package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.mail.internet.MimeMessage;
import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationLogRepository notificationLogRepository;
    private final NotificationTemplateRepository notificationTemplateRepository;
    private final JavaMailSender mailSender;
    private final RabbitTemplate rabbitTemplate;

    @Value("${notifications.email.enabled:true}")
    private boolean emailEnabled;

    @Value("${notifications.email.from:parcelboxcourier@gmail.com}")
    private String fromEmail;

    @Value("${notifications.email.from-name:Parcel Box Couriers}")
    private String fromName;

    public void sendShipmentNotification(Shipment shipment, String templateKey) {
        try {
            NotificationTemplate template = notificationTemplateRepository
                .findByTemplateKeyAndIsActiveTrue(templateKey)
                .orElse(null);
            if (template == null) return;

            String email = shipment.getCustomer().getUser().getEmail();
            String name = shipment.getCustomer().getUser().getFirstName();
            String subject = fillTemplate(template.getSubject(), Map.of(
                "shipmentNumber", shipment.getShipmentNumber(),
                "customerName", name,
                "destinationCountry", shipment.getDestinationCountry().getName(),
                "estimatedDelivery", String.valueOf(shipment.getEstimatedDelivery())
            ));
            String body = fillTemplate(template.getEmailBody(), Map.of(
                "shipmentNumber", shipment.getShipmentNumber(),
                "customerName", name,
                "destinationCountry", shipment.getDestinationCountry().getName(),
                "estimatedDelivery", String.valueOf(shipment.getEstimatedDelivery())
            ));

            sendEmail(email, subject, body, templateKey, "SHIPMENT", shipment.getId(),
                shipment.getCustomer().getUser());

            // In-app notification
            createInAppNotification(
                shipment.getCustomer().getUser(),
                subject,
                "Shipment " + shipment.getShipmentNumber() + " status updated",
                Notification.NotificationType.INFO,
                "SHIPMENT",
                shipment.getId()
            );
        } catch (Exception e) {
            log.error("Failed to send shipment notification: {}", e.getMessage());
        }
    }

    public void sendPickupScheduledNotification(Shipment shipment) {
        try {
            String email = shipment.getCustomer().getUser().getEmail();
            String name = shipment.getCustomer().getUser().getFirstName();
            String personName = shipment.getPickupPersonName() != null ? shipment.getPickupPersonName() : "Our pickup executive";
            String personPhone = shipment.getPickupPersonPhone() != null ? shipment.getPickupPersonPhone() : "N/A";
            String pickupDate = shipment.getPickupDate() != null ? shipment.getPickupDate().toString() : "as scheduled";
            String subject = "Pickup Scheduled — " + shipment.getShipmentNumber();
            String body = "<div style=\"font-family:sans-serif;max-width:600px;margin:auto\">"
                + "<h2 style=\"color:#1e40af\">Pickup Scheduled</h2>"
                + "<p>Dear <b>" + name + "</b>,</p>"
                + "<p>Your shipment <b>" + shipment.getShipmentNumber() + "</b> has been scheduled for pickup on <b>" + pickupDate + "</b>.</p>"
                + "<div style=\"background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:16px;margin:16px 0\">"
                + "<p style=\"margin:0 0 8px 0\"><b>Pickup Person Details</b></p>"
                + "<p style=\"margin:0 0 4px 0\">👤 <b>Name:</b> " + personName + "</p>"
                + "<p style=\"margin:0\">📞 <b>Mobile:</b> " + personPhone + "</p>"
                + "</div>"
                + "<p>Please keep your parcel ready. If you have questions, contact us or reply to this email.</p>"
                + "<p style=\"color:#6b7280;font-size:12px\">Parcel Box International Couriers</p>"
                + "</div>";
            sendEmail(email, subject, body, "PICKUP_SCHEDULED", "SHIPMENT", shipment.getId(),
                shipment.getCustomer().getUser());
            createInAppNotification(
                shipment.getCustomer().getUser(),
                subject,
                "Pickup person: " + personName + " (" + personPhone + ") will arrive on " + pickupDate,
                Notification.NotificationType.INFO,
                "SHIPMENT",
                shipment.getId()
            );
        } catch (Exception e) {
            log.error("Failed to send pickup scheduled notification: {}", e.getMessage());
        }
    }

    public void sendPickupNotification(PickupRequest pickup, String templateKey) {
        try {
            String email = pickup.getCustomer().getUser().getEmail();
            String subject = "Pickup " + pickup.getRequestNumber() + " Confirmed";
            String body = "<p>Your pickup <b>" + pickup.getRequestNumber()
                + "</b> is scheduled for " + pickup.getPickupDate()
                + " between " + pickup.getPickupTimeSlot() + ".</p>";
            sendEmail(email, subject, body, templateKey, "PICKUP", pickup.getId(),
                pickup.getCustomer().getUser());
        } catch (Exception e) {
            log.error("Failed to send pickup notification: {}", e.getMessage());
        }
    }

    public void sendPaymentNotification(Payment payment) {
        try {
            String email = payment.getCustomer().getUser().getEmail();
            String subject = "Payment Received - ₹" + payment.getAmount();
            String body = "<p>Your payment of <b>₹" + payment.getAmount()
                + "</b> has been received. Reference: " + payment.getPaymentReference() + "</p>";
            sendEmail(email, subject, body, "PAYMENT_SUCCESS", "PAYMENT", payment.getId(),
                payment.getCustomer().getUser());
        } catch (Exception e) {
            log.error("Failed to send payment notification: {}", e.getMessage());
        }
    }

    @Transactional
    public void sendEmail(String to, String subject, String htmlBody, String templateKey,
                           String refType, Long refId, User user) {
        if (!emailEnabled) return;

        NotificationLog logEntry = NotificationLog.builder()
            .user(user)
            .channel("EMAIL")
            .recipient(to)
            .subject(subject)
            .body(htmlBody)
            .templateKey(templateKey)
            .status(NotificationLog.DeliveryStatus.PENDING)
            .referenceType(refType)
            .referenceId(refId)
            .build();

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail, fromName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            mailSender.send(message);

            logEntry.setStatus(NotificationLog.DeliveryStatus.SENT);
            logEntry.setSentAt(LocalDateTime.now());
            log.info("Email sent to {} - {}", to, subject);
        } catch (Exception e) {
            logEntry.setStatus(NotificationLog.DeliveryStatus.FAILED);
            logEntry.setErrorMessage(e.getMessage());
            log.error("Failed to send email to {}: {}", to, e.getMessage());
        }
        notificationLogRepository.save(logEntry);
    }

    public void createInAppNotification(User user, String title, String message,
                                         Notification.NotificationType type,
                                         String category, Long referenceId) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setType(type);
        n.setCategory(category);
        n.setReferenceId(referenceId);
        n.setIsRead(false);
        notificationRepository.save(n);
    }

    private String fillTemplate(String template, Map<String, String> vars) {
        if (template == null) return "";
        String result = template;
        for (Map.Entry<String, String> e : vars.entrySet()) {
            result = result.replace("{{" + e.getKey() + "}}", e.getValue() != null ? e.getValue() : "");
        }
        return result;
    }
}
