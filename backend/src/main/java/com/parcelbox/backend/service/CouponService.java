package com.parcelbox.backend.service;

import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import com.parcelbox.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.*;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CouponService {

    private final CouponRepository couponRepository;
    private final CustomerRepository customerRepository;
    private final PaymentRepository paymentRepository;

    @Cacheable(value = "coupons", key = "#code")
    public Coupon validateAndGet(String code) {
        return couponRepository.findByCodeAndIsActiveTrue(code)
            .orElseThrow(() -> new ResourceNotFoundException("Coupon", "code", code));
    }

    public BigDecimal applyCoupon(String code, BigDecimal orderAmount, Long customerId) {
        Coupon coupon = validateAndGet(code);

        LocalDateTime now = LocalDateTime.now();
        if (coupon.getValidFrom() != null && now.isBefore(coupon.getValidFrom())) {
            throw new BusinessException("Coupon is not yet valid");
        }
        if (coupon.getValidUntil() != null && now.isAfter(coupon.getValidUntil())) {
            throw new BusinessException("Coupon has expired");
        }
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new BusinessException("Coupon usage limit reached");
        }
        if (coupon.getMinOrderAmount() != null && orderAmount.compareTo(coupon.getMinOrderAmount()) < 0) {
            throw new BusinessException("Minimum order amount ₹" + coupon.getMinOrderAmount() + " required");
        }

        BigDecimal discount;
        if (coupon.getDiscountType() == Coupon.DiscountType.PERCENTAGE) {
            discount = orderAmount.multiply(coupon.getDiscountValue())
                .divide(BigDecimal.valueOf(100));
            if (coupon.getMaxDiscountAmount() != null) {
                discount = discount.min(coupon.getMaxDiscountAmount());
            }
        } else {
            discount = coupon.getDiscountValue();
        }
        return discount.min(orderAmount);
    }

    @Transactional
    @CacheEvict(value = "coupons", key = "#code")
    public void incrementUsage(String code) {
        Coupon coupon = couponRepository.findByCodeAndIsActiveTrue(code)
            .orElseThrow(() -> new ResourceNotFoundException("Coupon", "code", code));
        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);
    }

    public Page<Coupon> getAllCoupons(int page, int size) {
        return couponRepository.findAll(PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @Transactional
    public Coupon saveCoupon(Coupon coupon) {
        return couponRepository.save(coupon);
    }

    @Transactional
    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }
}
