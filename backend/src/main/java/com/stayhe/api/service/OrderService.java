package com.stayhe.api.service;

import com.stayhe.api.dto.OrderRequest;
import com.stayhe.api.dto.OrderResponse;
import com.stayhe.api.model.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {

    OrderResponse createOrder(OrderRequest request, String userId);

    List<OrderResponse> getOrdersForUser(String userId);

    Page<OrderResponse> getOrdersForUser(String userId, Pageable pageable);

    OrderResponse getOrderById(String orderId, String requesterId, boolean isAdmin);

    OrderResponse cancelOrder(String orderId, String requesterId, boolean isAdmin);

    Page<OrderResponse> getAllOrders(OrderStatus statusFilter, Pageable pageable);

    OrderResponse updateOrderStatus(String orderId, OrderStatus targetStatus);
}
