package com.stayhe.api.dto;

import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Full order response payload returned for customer history, order detail, and admin views.
 */
public record OrderResponse(
        String id,
        String orderNumber,
        String userId,
        List<OrderItemResponse> items,
        AddressDto billingAddress,
        AddressDto shippingAddress,
        String orderNotes,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String paymentReference,
        OrderStatus orderStatus,
        BigDecimal subtotal,
        BigDecimal discount,
        BigDecimal shippingFee,
        BigDecimal total,
        Instant createdAt,
        Instant updatedAt
) {
}
