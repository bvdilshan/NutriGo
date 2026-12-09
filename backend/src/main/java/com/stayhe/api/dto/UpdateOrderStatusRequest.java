package com.stayhe.api.dto;

import com.stayhe.api.model.OrderStatus;
import jakarta.validation.constraints.NotNull;

/**
 * Admin request payload for advancing an order's fulfillment status.
 */
public record UpdateOrderStatusRequest(
        @NotNull(message = "Order status is required")
        OrderStatus orderStatus
) {
}
