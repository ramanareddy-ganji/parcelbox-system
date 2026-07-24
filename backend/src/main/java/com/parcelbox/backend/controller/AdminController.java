package com.parcelbox.backend.controller;

import com.parcelbox.backend.dto.response.ApiResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.repository.*;
import com.parcelbox.backend.service.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin management endpoints")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final DashboardService dashboardService;
    private final ShipmentService shipmentService;
    private final WebsiteService websiteService;
    private final CouponService couponService;
    private final CourierIntegrationService courierIntegrationService;
    private final EmployeeService employeeService;
    private final CmsService cmsService;
    private final ReportService reportService;
    private final NotificationTemplateRepository notificationTemplateRepository;
    private final CountryRepository countryRepository;
    private final PricingRepository pricingRepository;
    private final SettingRepository settingRepository;

    // ---- Dashboard ----

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get dashboard statistics")
    public ApiResponse<com.parcelbox.backend.dto.response.DashboardStatsResponse> getDashboard() {
        return ApiResponse.ok(dashboardService.getStats());
    }

    // ---- Shipments ----

    @GetMapping("/shipments")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all shipments")
    public ApiResponse<com.parcelbox.backend.dto.response.PageResponse<com.parcelbox.backend.dto.response.ShipmentResponse>> getShipments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok(shipmentService.getAllShipments(page, size, search));
    }

    @PutMapping("/shipments/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Update shipment status")
    public ApiResponse<com.parcelbox.backend.dto.response.ShipmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam String status,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) String pickupPersonName,
            @RequestParam(required = false) String pickupPersonPhone) {
        return ApiResponse.ok(shipmentService.updateShipmentStatus(
                id, status, location, description, null, pickupPersonName, pickupPersonPhone));
    }

    @DeleteMapping("/shipments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete shipment")
    public ApiResponse<Void> deleteShipment(@PathVariable Long id) {
        shipmentService.deleteShipment(id);
        return ApiResponse.ok("Shipment deleted", null);
    }

    // ---- Customers ----

    @GetMapping("/customers")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all customers")
    public ApiResponse<com.parcelbox.backend.dto.response.PageResponse<com.parcelbox.backend.dto.response.CustomerResponse>> getCustomers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ApiResponse.ok(websiteService.getCustomers(page, size, search));
    }

    // ---- Messages ----

    @GetMapping("/contact-messages")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get contact messages")
    public ApiResponse<com.parcelbox.backend.dto.response.PageResponse<ContactMessage>> getMessages(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(websiteService.getContactMessages(page, size));
    }

    @PutMapping("/contact-messages/{id}/read")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<ContactMessage> markRead(@PathVariable Long id) {
        return ApiResponse.ok(websiteService.markMessageRead(id));
    }

    // ---- Testimonials ----

    @GetMapping("/testimonials")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<com.parcelbox.backend.dto.response.PageResponse<Testimonial>> getTestimonials(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(websiteService.getAllTestimonials(page, size));
    }

    @PutMapping("/testimonials/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Testimonial> approveTestimonial(@PathVariable Long id) {
        return ApiResponse.ok(websiteService.approveTestimonial(id));
    }

    // ---- Coupons ----

    @GetMapping("/coupons")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all coupons")
    public ApiResponse<Page<Coupon>> getCoupons(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(couponService.getAllCoupons(page, size));
    }

    @PostMapping("/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create/update coupon")
    public ApiResponse<Coupon> saveCoupon(@RequestBody Coupon coupon) {
        return ApiResponse.ok(couponService.saveCoupon(coupon));
    }

    @DeleteMapping("/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ApiResponse.ok("Coupon deleted", null);
    }

    // ---- Courier Partners ----

    @GetMapping("/courier-partners")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all courier partners (admin)")
    public ApiResponse<Page<CourierPartner>> getCouriers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(courierIntegrationService.getAllPartners(page, size));
    }

    @PostMapping("/courier-partners")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CourierPartner> saveCourier(@RequestBody CourierPartner partner) {
        return ApiResponse.ok(courierIntegrationService.savePartner(partner));
    }

    @GetMapping("/courier-partners/{id}/config")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CourierPartnerConfig> getConfig(@PathVariable Long id) {
        return ApiResponse.ok(courierIntegrationService.getConfig(id));
    }

    @PostMapping("/courier-partners/{id}/config")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CourierPartnerConfig> saveConfig(@PathVariable Long id,
                                                         @RequestBody CourierPartnerConfig config) {
        config.setCourierPartner(courierIntegrationService.getPartner(id));
        return ApiResponse.ok(courierIntegrationService.saveConfig(config));
    }

    @PostMapping("/courier-partners/sync-tracking/{shipmentId}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<String> syncTracking(@PathVariable Long shipmentId) {
        return ApiResponse.ok(courierIntegrationService.syncTracking(shipmentId));
    }

    // ---- Employees ----

    @GetMapping("/employees")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get employees")
    public ApiResponse<Page<Employee>> getEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String department) {
        return ApiResponse.ok(employeeService.getAllEmployees(page, size, department));
    }

    @PostMapping("/employees")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Employee> saveEmployee(@RequestBody Employee employee) {
        return ApiResponse.ok(employeeService.saveEmployee(employee));
    }

    @DeleteMapping("/employees/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteEmployee(@PathVariable Long id) {
        employeeService.deleteEmployee(id);
        return ApiResponse.ok("Employee deactivated", null);
    }

    // ---- Drivers ----

    @GetMapping("/drivers")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<org.springframework.data.domain.Page<Driver>> getDrivers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(employeeService.getAllDrivers(page, size));
    }

    @GetMapping("/drivers/available")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<List<Driver>> getAvailableDrivers() {
        return ApiResponse.ok(employeeService.getAvailableDrivers());
    }

    @PostMapping("/drivers")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Driver> saveDriver(@RequestBody Driver driver) {
        return ApiResponse.ok(employeeService.saveDriver(driver));
    }

    // ---- Branches ----

    @GetMapping("/branches")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<List<Branch>> getBranches() {
        return ApiResponse.ok(employeeService.getAllBranches());
    }

    @PostMapping("/branches")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Branch> saveBranch(@RequestBody Branch branch) {
        return ApiResponse.ok(employeeService.saveBranch(branch));
    }

    // ---- CMS ----

    @GetMapping("/cms/pages")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<org.springframework.data.domain.Page<CmsPage>> cmsPages(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(cmsService.getAllPages(page, size));
    }

    @PostMapping("/cms/pages")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<CmsPage> savePage(@RequestBody CmsPage cmsPage) {
        return ApiResponse.ok(cmsService.savePage(cmsPage));
    }

    @DeleteMapping("/cms/pages/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deletePage(@PathVariable Long id) {
        cmsService.deletePage(id);
        return ApiResponse.ok("Page deleted", null);
    }

    @GetMapping("/cms/blog")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<org.springframework.data.domain.Page<BlogPost>> blogPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(cmsService.getAllPosts(page, size));
    }

    @PostMapping("/cms/blog")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<BlogPost> savePost(@RequestBody BlogPost post) {
        return ApiResponse.ok(cmsService.savePost(post));
    }

    @DeleteMapping("/cms/blog/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deletePost(@PathVariable Long id) {
        cmsService.deletePost(id);
        return ApiResponse.ok("Post deleted", null);
    }

    @GetMapping("/cms/banners")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<List<HeroBanner>> banners() {
        return ApiResponse.ok(cmsService.getAllBanners());
    }

    @PostMapping("/cms/banners")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<HeroBanner> saveBanner(@RequestBody HeroBanner banner) {
        return ApiResponse.ok(cmsService.saveBanner(banner));
    }

    @DeleteMapping("/cms/banners/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> deleteBanner(@PathVariable Long id) {
        cmsService.deleteBanner(id);
        return ApiResponse.ok("Banner deleted", null);
    }

    // ---- Reports ----

    @GetMapping("/reports/analytics")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get analytics summary for date range")
    public ApiResponse<Map<String, Object>> analytics(
            @RequestParam(defaultValue = "2024-01-01T00:00:00") String from,
            @RequestParam(defaultValue = "2099-12-31T23:59:59") String to) {
        java.time.LocalDateTime f = java.time.LocalDateTime.parse(from);
        java.time.LocalDateTime t = java.time.LocalDateTime.parse(to);
        return ApiResponse.ok(reportService.getAnalyticsSummary(f, t));
    }

    @GetMapping("/reports/shipments/excel")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Download shipments as Excel")
    public org.springframework.http.ResponseEntity<byte[]> downloadShipmentsExcel(
            @RequestParam(defaultValue = "2024-01-01T00:00:00") String from,
            @RequestParam(defaultValue = "2099-12-31T23:59:59") String to) throws Exception {
        byte[] data = reportService.generateShipmentsExcel(
            java.time.LocalDateTime.parse(from), java.time.LocalDateTime.parse(to));
        return org.springframework.http.ResponseEntity.ok()
            .header("Content-Disposition", "attachment; filename=shipments.xlsx")
            .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
            .body(data);
    }

    @GetMapping("/reports/payments/excel")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Download payments as Excel")
    public org.springframework.http.ResponseEntity<byte[]> downloadPaymentsExcel(
            @RequestParam(defaultValue = "2024-01-01T00:00:00") String from,
            @RequestParam(defaultValue = "2099-12-31T23:59:59") String to) throws Exception {
        byte[] data = reportService.generatePaymentsExcel(
            java.time.LocalDateTime.parse(from), java.time.LocalDateTime.parse(to));
        return org.springframework.http.ResponseEntity.ok()
            .header("Content-Disposition", "attachment; filename=payments.xlsx")
            .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
            .body(data);
    }

    // ---- Notification Templates ----

    @GetMapping("/notification-templates")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<NotificationTemplate>> getTemplates() {
        return ApiResponse.ok(notificationTemplateRepository.findAll());
    }

    // ---- Countries (admin CRUD) ----

    @GetMapping("/countries")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all countries (admin)")
    public ApiResponse<List<Country>> getCountriesAdmin() {
        return ApiResponse.ok(countryRepository.findAll(Sort.by("displayOrder").ascending()));
    }

    @PostMapping("/countries")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create or update country")
    public ApiResponse<Country> saveCountry(@RequestBody Country country) {
        return ApiResponse.ok(countryRepository.save(country));
    }

    @DeleteMapping("/countries/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete country")
    public ApiResponse<Void> deleteCountry(@PathVariable Long id) {
        countryRepository.deleteById(id);
        return ApiResponse.ok("Country deleted", null);
    }

    // ---- Pricing (admin CRUD) ----

    @GetMapping("/pricing")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all pricing rules")
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public ApiResponse<List<Pricing>> getPricingAdmin() {
        List<Pricing> list = pricingRepository.findAll(Sort.by("id").ascending());
        // Force-load lazy country associations before serialization
        list.forEach(p -> { if (p.getCountry() != null) p.getCountry().getName(); });
        return ApiResponse.ok(list);
    }

    @PostMapping("/pricing")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create or update pricing rule")
    @org.springframework.transaction.annotation.Transactional
    public ApiResponse<Pricing> savePricing(@RequestBody java.util.Map<String, Object> body) {
        Long pricingId = body.get("id") != null ? Long.valueOf(body.get("id").toString()) : null;
        Pricing pricing = pricingId != null
            ? pricingRepository.findById(pricingId).orElse(new Pricing())
            : new Pricing();

        // Resolve country by id from nested object
        Object countryObj = body.get("country");
        if (countryObj instanceof java.util.Map) {
            Object countryId = ((java.util.Map<?, ?>) countryObj).get("id");
            if (countryId != null && !countryId.toString().isBlank()) {
                try {
                    Long cid = Long.valueOf(new java.math.BigDecimal(countryId.toString()).longValue());
                    pricing.setCountry(countryRepository.findById(cid)
                        .orElseThrow(() -> new com.parcelbox.backend.exception.ResourceNotFoundException("Country", cid)));
                } catch (NumberFormatException e) {
                    throw new com.parcelbox.backend.exception.BusinessException("Invalid country id: " + countryId);
                }
            }
        }
        if (pricing.getCountry() == null) {
            throw new com.parcelbox.backend.exception.BusinessException("Country is required");
        }

        if (body.get("serviceType") != null)
            pricing.setServiceType(Pricing.ServiceType.valueOf(body.get("serviceType").toString()));
        if (body.get("parcelType") != null)
            pricing.setParcelType(body.get("parcelType").toString());
        if (body.get("weightMin") != null)
            pricing.setWeightMin(new java.math.BigDecimal(body.get("weightMin").toString()));
        if (body.get("weightMax") != null)
            pricing.setWeightMax(new java.math.BigDecimal(body.get("weightMax").toString()));
        if (body.get("basePrice") != null)
            pricing.setBasePrice(new java.math.BigDecimal(body.get("basePrice").toString()));
        if (body.get("perKgPrice") != null)
            pricing.setPerKgPrice(new java.math.BigDecimal(body.get("perKgPrice").toString()));
        if (body.get("fuelSurchargePercent") != null)
            pricing.setFuelSurchargePercent(new java.math.BigDecimal(body.get("fuelSurchargePercent").toString()));
        if (body.get("taxPercent") != null)
            pricing.setTaxPercent(new java.math.BigDecimal(body.get("taxPercent").toString()));
        if (body.get("minChargeableWeight") != null)
            pricing.setMinChargeableWeight(new java.math.BigDecimal(body.get("minChargeableWeight").toString()));
        if (body.get("isActive") != null)
            pricing.setIsActive(Boolean.valueOf(body.get("isActive").toString()));

        Pricing saved = pricingRepository.save(pricing);
        // Re-fetch to ensure country is fully loaded for the response
        return ApiResponse.ok(pricingRepository.findById(saved.getId()).orElse(saved));
    }

    @DeleteMapping("/pricing/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete pricing rule")
    public ApiResponse<Void> deletePricing(@PathVariable Long id) {
        pricingRepository.deleteById(id);
        return ApiResponse.ok("Pricing rule deleted", null);
    }

    // ---- Settings (admin CRUD) ----

    @GetMapping("/settings")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    @Operation(summary = "Get all settings")
    public ApiResponse<List<Setting>> getAllSettings() {
        return ApiResponse.ok(settingRepository.findAll(Sort.by("settingGroup", "settingKey").ascending()));
    }

    @PutMapping("/settings/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update setting value")
    public ApiResponse<Setting> updateSetting(@PathVariable Long id,
                                               @RequestParam String value) {
        Setting s = settingRepository.findById(id)
            .orElseThrow(() -> new com.parcelbox.backend.exception.ResourceNotFoundException("Setting", id));
        s.setSettingValue(value);
        return ApiResponse.ok(settingRepository.save(s));
    }
}
