package com.stayhe.api.dto;

import com.stayhe.api.model.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

/**
 * Request payload for placing a new Stayhe order.
 */
public record OrderRequest(
        @NotEmpty(message = "Order must contain at least one item")
        @Valid
        List<OrderItemRequest> items,

        @NotNull(message = "Billing address is required")
        @Valid
        AddressDto billingAddress,

        @Valid
        AddressDto shippingAddress,

        @Size(max = 1000, message = "Order notes must not exceed 1000 characters")
        String orderNotes,

        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod
) {
}
