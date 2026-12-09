package com.stayhe.api.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Product representation returned to storefront and admin clients.
 */
public record ProductResponse(
        String id,
        String title,
        String sku,
        String description,
        Map<String, String> additionalInfo,
        NutritionSummaryDto nutritionSummary,
        BigDecimal price,
        BigDecimal originalPrice,
        Integer discountPercent,
        Integer stockQuantity,
        boolean inStock,
        Double rating,
        Integer reviewCount,
        List<String> tags,
        String categoryId,
        String categoryName,
        List<String> imageUrls,
        boolean featured,
        Instant createdAt
) {
}
