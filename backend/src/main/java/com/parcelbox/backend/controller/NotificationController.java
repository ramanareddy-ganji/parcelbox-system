package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.entity.Notification;
import com.parcelbox.backend.entity.NotificationLog;
import com.parcelbox.backend.repository.NotificationLogRepository;
import com.parcelbox.backend.repository.NotificationRepository;
import com.parcelbox.backend.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Notification management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class NotificationController {

    private final NotificationRepository notificationRepository;
    private final NotificationLogRepository notificationLogRepository;

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Get user notifications")
    public ApiResponse<Page<Notification>> getUserNotifications(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(notificationRepository.findByUserIdOrderByCreatedAtDesc(
            userId, PageRequest.of(page, size)));
    }

    @PutMapping("/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Mark notification as read")
    public ApiResponse<Void> markRead(@PathVariable Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
        return ApiResponse.ok("Marked as read", null);
    }

    @PutMapping("/user/{userId}/read-all")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER','CUSTOMER')")
    @Operation(summary = "Mark all notifications as read for user")
    public ApiResponse<Void> markAllRead(@PathVariable Long userId) {
        notificationRepository.findByUserIdAndIsReadFalse(userId).forEach(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
        return ApiResponse.ok("All marked as read", null);
    }

    @GetMapping("/logs")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get notification delivery logs")
    public ApiResponse<Page<NotificationLog>> logs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        if (status != null && !status.isBlank()) {
            return ApiResponse.ok(notificationLogRepository.findByStatus(
                NotificationLog.DeliveryStatus.valueOf(status), pageable));
        }
        return ApiResponse.ok(notificationLogRepository.findAll(pageable));
    }
}
