package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.TrackingResponse;
import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.service.TrackingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/tracking")
@RequiredArgsConstructor
@Tag(name = "Tracking", description = "Shipment tracking (public)")
public class TrackingController {

    private final TrackingService trackingService;

    @GetMapping("/{shipmentNumber}")
    @Operation(summary = "Track shipment by shipment number")
    public ApiResponse<TrackingResponse> trackShipment(@PathVariable String shipmentNumber) {
        return ApiResponse.ok(trackingService.trackShipment(shipmentNumber));
    }
}
