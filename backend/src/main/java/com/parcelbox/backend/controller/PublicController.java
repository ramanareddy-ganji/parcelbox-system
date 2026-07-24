package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.request.*;
import com.parcelbox.backend.dto.response.*;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/public")
@RequiredArgsConstructor
@Tag(name = "Public Website", description = "Public APIs - no auth required")
public class PublicController {

    private final WebsiteService websiteService;
    private final PricingService pricingService;

    @GetMapping("/countries")
    @Operation(summary = "Get all active countries")
    public ApiResponse<List<Country>> getCountries() {
        return ApiResponse.ok(websiteService.getAllActiveCountries());
    }

    @GetMapping("/countries/popular")
    @Operation(summary = "Get popular countries")
    public ApiResponse<List<Country>> getPopularCountries() {
        return ApiResponse.ok(websiteService.getPopularCountries());
    }

    @GetMapping("/testimonials")
    @Operation(summary = "Get approved testimonials")
    public ApiResponse<List<Testimonial>> getTestimonials() {
        return ApiResponse.ok(websiteService.getApprovedTestimonials());
    }

    @GetMapping("/faqs")
    @Operation(summary = "Get all FAQs")
    public ApiResponse<List<Faq>> getFaqs() {
        return ApiResponse.ok(websiteService.getActiveFaqs());
    }

    @GetMapping("/settings")
    @Operation(summary = "Get public settings (company info)")
    public ApiResponse<List<Setting>> getSettings() {
        return ApiResponse.ok(websiteService.getPublicSettings());
    }

    @GetMapping("/courier-partners")
    @Operation(summary = "Get courier partners")
    public ApiResponse<List<CourierPartner>> getCourierPartners() {
        return ApiResponse.ok(websiteService.getActiveCourierPartners());
    }

    @PostMapping("/contact")
    @Operation(summary = "Submit contact form")
    public ApiResponse<Void> submitContact(@Valid @RequestBody ContactMessageRequest request,
                                            HttpServletRequest httpRequest) {
        websiteService.submitContactMessage(request, httpRequest.getRemoteAddr());
        return ApiResponse.ok("Your message has been received. We'll get back to you soon!", null);
    }

    @PostMapping("/quote")
    @Operation(summary = "Get shipping quote (public)")
    public ApiResponse<QuoteResponse> getQuote(@Valid @RequestBody QuoteRequest request) {
        return ApiResponse.ok(pricingService.calculateQuote(request));
    }
}
