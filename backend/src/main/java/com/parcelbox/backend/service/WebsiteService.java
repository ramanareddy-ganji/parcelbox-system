package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.request.ContactMessageRequest;
import com.parcelbox.backend.dto.response.*;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.ResourceNotFoundException;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebsiteService {

    private final CountryRepository countryRepository;
    private final TestimonialRepository testimonialRepository;
    private final FaqRepository faqRepository;
    private final SettingRepository settingRepository;
    private final CourierPartnerRepository courierPartnerRepository;
    private final ContactMessageRepository contactMessageRepository;
    private final CustomerRepository customerRepository;

    // ---- Countries ----

    @Cacheable("countries")
    public List<Country> getAllActiveCountries() {
        return countryRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    @Cacheable("countries")
    public List<Country> getPopularCountries() {
        return countryRepository.findByIsActiveTrueAndPopularTrueOrderByDisplayOrderAsc();
    }

    // ---- Testimonials ----

    public List<Testimonial> getApprovedTestimonials() {
        return testimonialRepository.findByIsApprovedTrueOrderByDisplayOrderAsc();
    }

    public PageResponse<Testimonial> getAllTestimonials(int page, int size) {
        Page<Testimonial> t = testimonialRepository.findAll(
            PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return PageResponse.from(t);
    }

    @Transactional
    public Testimonial approveTestimonial(Long id) {
        Testimonial t = testimonialRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Testimonial", id));
        t.setIsApproved(true);
        return testimonialRepository.save(t);
    }

    // ---- FAQs ----

    @Cacheable("faqs")
    public List<Faq> getActiveFaqs() {
        return faqRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // ---- Settings ----

    public List<Setting> getPublicSettings() {
        return settingRepository.findByIsPublicTrue();
    }

    // ---- Courier Partners ----

    @Cacheable("couriers")
    public List<CourierPartner> getActiveCourierPartners() {
        return courierPartnerRepository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // ---- Contact ----

    @Transactional
    public ContactMessage submitContactMessage(ContactMessageRequest request, String ip) {
        ContactMessage msg = ContactMessage.builder()
            .fullName(request.getFullName())
            .email(request.getEmail())
            .phone(request.getPhone())
            .subject(request.getSubject())
            .message(request.getMessage())
            .status(ContactMessage.MessageStatus.UNREAD)
            .ipAddress(ip)
            .build();
        return contactMessageRepository.save(msg);
    }

    public PageResponse<ContactMessage> getContactMessages(int page, int size) {
        Page<ContactMessage> msgs = contactMessageRepository.findAll(
            PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return PageResponse.from(msgs);
    }

    @Transactional
    public ContactMessage markMessageRead(Long id) {
        ContactMessage msg = contactMessageRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("ContactMessage", id));
        msg.setStatus(ContactMessage.MessageStatus.READ);
        return contactMessageRepository.save(msg);
    }

    // ---- Customers ----

    public PageResponse<CustomerResponse> getCustomers(int page, int size, String search) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<Customer> customers;
        if (search != null && !search.isBlank()) {
            customers = customerRepository.searchCustomers(search, pageable);
        } else {
            customers = customerRepository.findAll(pageable);
        }
        return PageResponse.from(customers.map(this::toCustomerResponse));
    }

    private CustomerResponse toCustomerResponse(Customer c) {
        return CustomerResponse.builder()
            .id(c.getId())
            .customerCode(c.getCustomerCode())
            .firstName(c.getUser().getFirstName())
            .lastName(c.getUser().getLastName())
            .email(c.getUser().getEmail())
            .phone(c.getUser().getPhone())
            .companyName(c.getCompanyName())
            .totalShipments(c.getTotalShipments())
            .totalSpent(c.getTotalSpent())
            .isActive(c.getUser().getIsActive())
            .createdAt(c.getCreatedAt())
            .build();
    }
}
