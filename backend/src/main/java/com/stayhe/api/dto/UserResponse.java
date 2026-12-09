package com.stayhe.api.dto;

import com.stayhe.api.model.Role;

import java.time.Instant;
import java.util.List;

/**
 * Sanitized user representation returned by API endpoints (never exposes password hashes).
 */
public record UserResponse(
        String id,
        String firstName,
        String lastName,
        String email,
        String phone,
        Role role,
        String avatarUrl,
        AddressDto billingAddress,
        AddressDto shippingAddress,
        List<String> wishlistProductIds,
        Instant createdAt
) {
}
