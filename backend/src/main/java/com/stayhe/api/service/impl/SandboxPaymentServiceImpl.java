package com.stayhe.api.service.impl;

import com.stayhe.api.dto.SandboxPaymentRequest;
import com.stayhe.api.dto.SandboxPaymentResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.ForbiddenException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.model.Order;
import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;
import com.stayhe.api.repository.OrderRepository;
import com.stayhe.api.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

/**
 * Simulates sandbox payment processing for non-COD checkout orders.
 */
@Service
@RequiredArgsConstructor
public class SandboxPaymentServiceImpl implements PaymentService {

    private final OrderRepository orderRepository;

    @Override
    @Transactional
    public SandboxPaymentResponse initiateSandboxPayment(SandboxPaymentRequest request, String userId) {
        Long ordId = IdUtils.parseId(request.orderId(), "Order");
        Order order = orderRepository.findById(ordId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.orderId()));

        String ownerId = order.getUser() != null ? String.valueOf(order.getUser().getId()) : "";
        if (!ownerId.equals(userId)) {
            throw new ForbiddenException("You do not have permission to pay for this order");
        }

        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Cannot initiate payment for a cancelled order");
        }

        if (order.getPaymentStatus() == PaymentStatus.PAID) {
            throw new BadRequestException("Order has already been paid");
        }

        PaymentMethod effectiveMethod = request.paymentMethod() != null
                ? request.paymentMethod()
                : order.getPaymentMethod();

        if (effectiveMethod == PaymentMethod.COD) {
            throw new BadRequestException("Cash on delivery orders do not require online payment initiation");
        }

        boolean succeeded = request.simulateSuccess() == null || request.simulateSuccess();
        PaymentStatus newStatus = succeeded ? PaymentStatus.PAID : PaymentStatus.FAILED;
        String reference = "SBX-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        Instant processedAt = Instant.now();

        order.setPaymentMethod(effectiveMethod);
        order.setPaymentStatus(newStatus);
        order.setPaymentReference(reference);
        orderRepository.save(order);

        String message = succeeded
                ? "Sandbox payment authorized and captured"
                : "Sandbox payment was declined in simulation mode";

        return new SandboxPaymentResponse(
                String.valueOf(order.getId()),
                order.getOrderNumber(),
                effectiveMethod,
                newStatus,
                reference,
                order.getTotal(),
                message,
                processedAt
        );
    }
}
