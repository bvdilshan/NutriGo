package com.stayhe.api.dto;

import com.stayhe.api.model.PaymentMethod;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/**
 * Request payload to initiate a sandbox payment simulation for an existing order.
 */
public record SandboxPaymentRequest(
        @NotBlank(message = "Order ID is required")
        String orderId,

        PaymentMethod paymentMethod,

        @Pattern(regexp = "^$|^[0-9]{4}$", message = "cardLast4 must be exactly 4 digits")
        String cardLast4,

        Boolean simulateSuccess
) {
}
