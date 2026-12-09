package com.stayhe.api.dto;

import java.math.BigDecimal;

/**
 * Query parameters used to filter and sort products.
 */
public record ProductFilterParams(
        String search,
        String category,
        BigDecimal minPrice,
        BigDecimal maxPrice,
        Double minRating,
        String tag,
        Boolean featured,
        Boolean inStock,
        String sort
) {
}
