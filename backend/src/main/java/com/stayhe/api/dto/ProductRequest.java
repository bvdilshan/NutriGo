package com.stayhe.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Request payload for creating or updating a Stayhe healthy meal product.
 */
public record ProductRequest(
        @NotBlank(message = "Product title is required")
        @Size(max = 160, message = "Product title must not exceed 160 characters")
        String title,

        @Size(max = 64, message = "SKU must not exceed 64 characters")
        String sku,

        @NotBlank(message = "Product description is required")
        @Size(max = 4000, message = "Description must not exceed 4000 characters")
        String description,

        Map<String, String> additionalInfo,

        @Valid
        NutritionSummaryDto nutritionSummary,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.01", message = "Price must be greater than zero")
        BigDecimal price,

        @DecimalMin(value = "0.01", message = "Original price must be greater than zero")
        BigDecimal originalPrice,

        @Min(value = 0, message = "Discount percent must be at least 0")
        @Max(value = 100, message = "Discount percent must not exceed 100")
        Integer discountPercent,

        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        Integer stockQuantity,

        Boolean inStock,

        List<String> tags,

        @NotBlank(message = "Category ID is required")
        String categoryId,

        List<String> imageUrls,

        Boolean featured
) {
}
