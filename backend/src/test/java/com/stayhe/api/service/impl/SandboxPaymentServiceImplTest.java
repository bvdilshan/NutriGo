package com.stayhe.api.service.impl;

import com.stayhe.api.dto.SandboxPaymentRequest;
import com.stayhe.api.dto.SandboxPaymentResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.model.Order;
import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.OrderRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SandboxPaymentServiceImplTest {

    @Mock
    private OrderRepository orderRepository;

    private SandboxPaymentServiceImpl paymentService;

    @BeforeEach
    void setUp() {
        paymentService = new SandboxPaymentServiceImpl(orderRepository);
    }

    @Test
    void initiateSandboxPayment_marksOrderPaidWithReference() {
        User owner = User.builder().id(1L).build();
        Order order = Order.builder()
                .id(100L)
                .orderNumber("STH-20261209-ABC123")
                .user(owner)
                .paymentMethod(PaymentMethod.SANDBOX_CARD)
                .paymentStatus(PaymentStatus.PENDING)
                .orderStatus(OrderStatus.ORDER_RECEIVED)
                .total(new BigDecimal("42.50"))
                .build();

        when(orderRepository.findById(100L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        SandboxPaymentResponse response = paymentService.initiateSandboxPayment(
                new SandboxPaymentRequest("100", PaymentMethod.SANDBOX_CARD, "4242", true),
                "1"
        );

        assertThat(response.paymentStatus()).isEqualTo(PaymentStatus.PAID);
        assertThat(response.paymentReference()).startsWith("SBX-");
        assertThat(order.getPaymentStatus()).isEqualTo(PaymentStatus.PAID);
    }

    @Test
    void initiateSandboxPayment_rejectsCodOrders() {
        User owner = User.builder().id(1L).build();
        Order order = Order.builder()
                .id(101L)
                .user(owner)
                .paymentMethod(PaymentMethod.COD)
                .paymentStatus(PaymentStatus.PENDING)
                .orderStatus(OrderStatus.ORDER_RECEIVED)
                .total(new BigDecimal("20.00"))
                .build();

        when(orderRepository.findById(101L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> paymentService.initiateSandboxPayment(
                new SandboxPaymentRequest("101", null, null, true), "1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Cash on delivery");
    }
}
