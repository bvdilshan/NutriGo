package com.stayhe.api.dto;

/**
 * Public response DTO for a product category.
 */
public record CategoryResponse(
        String id,
        String name,
        String slug,
        String description,
        String imageUrl,
        boolean active
) {
}
