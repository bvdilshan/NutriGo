package com.stayhe.api.mapper;

import com.stayhe.api.dto.OrderItemResponse;
import com.stayhe.api.dto.OrderResponse;
import com.stayhe.api.model.Order;
import com.stayhe.api.model.OrderItem;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

@Component
@RequiredArgsConstructor
public class OrderMapper {

    private final AddressMapper addressMapper;

    public OrderResponse toResponse(Order order) {
        List<OrderItemResponse> itemResponses = order.getItems() != null
                ? order.getItems().stream().map(this::toItemResponse).toList()
                : Collections.emptyList();

        String userId = order.getUser() != null && order.getUser().getId() != null
                ? String.valueOf(order.getUser().getId())
                : null;

        return new OrderResponse(
                order.getId() != null ? String.valueOf(order.getId()) : null,
                order.getOrderNumber(),
                userId,
                itemResponses,
                addressMapper.toDto(order.getBillingAddress()),
                addressMapper.toDto(order.getShippingAddress()),
                order.getOrderNotes(),
                order.getPaymentMethod(),
                order.getPaymentStatus(),
                order.getPaymentReference(),
                order.getOrderStatus(),
                order.getSubtotal(),
                order.getDiscount(),
                order.getShippingFee(),
                order.getTotal(),
                order.getCreatedAt(),
                order.getUpdatedAt()
        );
    }

    private OrderItemResponse toItemResponse(OrderItem item) {
        String productId = item.getProduct() != null && item.getProduct().getId() != null
                ? String.valueOf(item.getProduct().getId())
                : null;

        return new OrderItemResponse(
                productId,
                item.getTitle(),
                item.getImageUrl(),
                item.getUnitPrice(),
                item.getQuantity(),
                item.getSubtotal()
        );
    }
}
