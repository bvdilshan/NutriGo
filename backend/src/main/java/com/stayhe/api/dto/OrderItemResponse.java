package com.stayhe.api.dto;

import java.math.BigDecimal;

/**
 * Line item snapshot returned within an {@link OrderResponse}.
 */
public record OrderItemResponse(
        String productId,
        String title,
        String imageUrl,
        BigDecimal unitPrice,
        Integer quantity,
        BigDecimal subtotal
) {
}
