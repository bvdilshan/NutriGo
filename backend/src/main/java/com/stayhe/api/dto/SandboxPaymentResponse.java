package com.stayhe.api.dto;

import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Response payload returned by the sandbox payment simulation endpoint.
 */
public record SandboxPaymentResponse(
        String orderId,
        String orderNumber,
        PaymentMethod paymentMethod,
        PaymentStatus paymentStatus,
        String paymentReference,
        BigDecimal amount,
        String message,
        Instant processedAt
) {
}
