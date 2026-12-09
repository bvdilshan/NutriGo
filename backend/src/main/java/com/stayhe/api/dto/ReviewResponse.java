package com.stayhe.api.dto;

import java.time.Instant;

/**
 * Public response DTO for a product review.
 */
public record ReviewResponse(
        String id,
        String productId,
        String userId,
        String userName,
        Integer rating,
        String comment,
        Instant createdAt
) {
}
