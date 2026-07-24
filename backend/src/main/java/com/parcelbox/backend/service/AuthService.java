package com.parcelbox.backend.service;

import com.parcelbox.backend.dto.request.LoginRequest;
import com.parcelbox.backend.dto.request.RegisterRequest;
import com.parcelbox.backend.dto.request.UpdateProfileRequest;
import com.parcelbox.backend.dto.response.AuthResponse;
import com.parcelbox.backend.entity.*;
import com.parcelbox.backend.exception.*;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import com.parcelbox.backend.repository.*;
import com.parcelbox.backend.security.JwtUtil;
import com.parcelbox.backend.util.NumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RoleRepository roleRepository;
    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException("Email already registered: " + request.getEmail());
        }

        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
            .orElseThrow(() -> new ResourceNotFoundException("Role ROLE_CUSTOMER not found"));

        User user = User.builder()
            .email(request.getEmail().toLowerCase().trim())
            .password(passwordEncoder.encode(request.getPassword()))
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .phone(request.getPhone())
            .role(customerRole)
            .isActive(true)
            .isEmailVerified(true) // auto-verify for now
            .build();
        user = userRepository.save(user);

        String customerCode = NumberGenerator.generateCustomerCode();
        while (customerRepository.existsByCustomerCode(customerCode)) {
            customerCode = NumberGenerator.generateCustomerCode();
        }

        Customer customer = Customer.builder()
            .user(user)
            .customerCode(customerCode)
            .companyName(request.getCompanyName())
            .isBusiness(request.getIsBusiness() != null && request.getIsBusiness())
            .build();
        customer = customerRepository.save(customer);

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String accessToken = jwtUtil.generateToken(userDetails);
        String refreshToken = generateRefreshToken(user);

        log.info("New customer registered: {}", user.getEmail());

        return buildAuthResponse(user, customer, accessToken, refreshToken);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().toLowerCase().trim();
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
            );
        } catch (DisabledException | LockedException e) {
            throw new BusinessException("Your account is disabled. Please contact support.");
        } catch (BadCredentialsException e) {
            throw new BusinessException("Invalid email or password");
        }

        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        if (!user.getIsActive()) {
            throw new BusinessException("Your account is disabled. Please contact support.");
        }

        // Update last login
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String accessToken = jwtUtil.generateToken(userDetails);
        String refreshToken = generateRefreshToken(user);

        return buildAuthResponse(user, customer, accessToken, refreshToken);
    }

    @Transactional
    public AuthResponse refreshToken(String token) {
        RefreshToken refreshToken = refreshTokenRepository.findByToken(token)
            .orElseThrow(() -> new BusinessException("Invalid refresh token"));

        if (refreshToken.isExpired()) {
            refreshTokenRepository.delete(refreshToken);
            throw new BusinessException("Refresh token expired. Please login again.");
        }

        User user = refreshToken.getUser();
        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String newAccessToken = jwtUtil.generateToken(userDetails);
        String newRefreshToken = generateRefreshToken(user);

        return buildAuthResponse(user, customer, newAccessToken, newRefreshToken);
    }

    @Transactional
    public void logout(Long userId) {
        refreshTokenRepository.deleteByUserId(userId);
    }

    @Transactional
    public AuthResponse updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        if (request.getFirstName() != null) user.setFirstName(request.getFirstName().trim());
        if (request.getLastName() != null)  user.setLastName(request.getLastName().trim());
        if (request.getPhone() != null)     user.setPhone(request.getPhone().trim());
        user = userRepository.save(user);

        Customer customer = customerRepository.findByUserId(user.getId()).orElse(null);
        if (customer != null && request.getCompanyName() != null) {
            customer.setCompanyName(request.getCompanyName().trim());
            customerRepository.save(customer);
        }

        // Return updated user info (no new tokens — caller keeps existing tokens)
        return AuthResponse.builder()
            .userId(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .phone(user.getPhone())
            .role(user.getRole().getName())
            .customerId(customer != null ? customer.getId() : null)
            .customerCode(customer != null ? customer.getCustomerCode() : null)
            .build();
    }

    private String generateRefreshToken(User user) {
        String token = java.util.UUID.randomUUID().toString();
        RefreshToken refreshToken = RefreshToken.builder()
            .user(user)
            .token(token)
            .expiresAt(LocalDateTime.now().plusDays(7))
            .build();
        refreshTokenRepository.deleteByUserId(user.getId());
        refreshTokenRepository.save(refreshToken);
        return token;
    }

    private AuthResponse buildAuthResponse(User user, Customer customer, String accessToken, String refreshToken) {
        return AuthResponse.builder()
            .accessToken(accessToken)
            .refreshToken(refreshToken)
            .tokenType("Bearer")
            .userId(user.getId())
            .email(user.getEmail())
            .firstName(user.getFirstName())
            .lastName(user.getLastName())
            .phone(user.getPhone())
            .role(user.getRole().getName())
            .customerId(customer != null ? customer.getId() : null)
            .customerCode(customer != null ? customer.getCustomerCode() : null)
            .build();
    }
}
