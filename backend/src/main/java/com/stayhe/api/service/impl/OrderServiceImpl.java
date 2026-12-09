package com.stayhe.api.service.impl;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.dto.OrderItemRequest;
import com.stayhe.api.dto.OrderRequest;
import com.stayhe.api.dto.OrderResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.ForbiddenException;
import com.stayhe.api.exception.ResourceNotFoundException;
import com.stayhe.api.mapper.AddressMapper;
import com.stayhe.api.mapper.OrderMapper;
import com.stayhe.api.model.Address;
import com.stayhe.api.model.Order;
import com.stayhe.api.model.OrderItem;
import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentStatus;
import com.stayhe.api.model.Product;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.OrderRepository;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.repository.UserRepository;
import com.stayhe.api.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Coordinates transactional order placement, stock adjustments, pricing totals,
 * and fulfillment status transitions.
 */
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final DateTimeFormatter ORDER_DATE_FORMAT =
            DateTimeFormatter.ofPattern("yyyyMMdd").withZone(ZoneOffset.UTC);

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final AddressMapper addressMapper;
    private final OrderMapper orderMapper;
    private final AppProperties appProperties;

    @Override
    @Transactional
    public OrderResponse createOrder(OrderRequest request, String userId) {
        Long usrId = IdUtils.parseId(userId, "User");
        User user = userRepository.findById(usrId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        // Consolidate duplicate product IDs so stock validation and line items are consistent.
        Map<Long, Integer> requestedQuantities = new LinkedHashMap<>();
        for (OrderItemRequest item : request.items()) {
            Long prodId = IdUtils.parseId(item.productId(), "Product");
            requestedQuantities.merge(prodId, item.quantity(), Integer::sum);
        }

        Address billing = addressMapper.toModel(request.billingAddress());
        Address shipping = request.shippingAddress() != null
                ? addressMapper.toModel(request.shippingAddress())
                : addressMapper.toModel(request.billingAddress());

        Instant now = Instant.now();
        Order order = Order.builder()
                .orderNumber(generateOrderNumber(now))
                .user(user)
                .billingAddress(billing)
                .shippingAddress(shipping)
                .orderNotes(request.orderNotes() != null ? request.orderNotes().trim() : null)
                .paymentMethod(request.paymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .orderStatus(OrderStatus.ORDER_RECEIVED)
                .discount(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .createdAt(now)
                .updatedAt(now)
                .build();

        List<OrderItem> orderItems = new ArrayList<>();
        List<Product> productsToUpdate = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : requestedQuantities.entrySet()) {
            Long productId = entry.getKey();
            int quantity = entry.getValue();

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + productId));

            int currentStock = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
            if (!product.isInStock() || currentStock < quantity) {
                throw new BadRequestException("Insufficient stock for product: " + product.getTitle());
            }

            int remainingStock = currentStock - quantity;
            product.setStockQuantity(remainingStock);
            product.setInStock(remainingStock > 0);
            productsToUpdate.add(product);

            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineSubtotal = unitPrice.multiply(BigDecimal.valueOf(quantity)).setScale(2, RoundingMode.HALF_UP);
            String primaryImage = product.getImageUrls() != null && !product.getImageUrls().isEmpty()
                    ? product.getImageUrls().get(0)
                    : null;

            orderItems.add(OrderItem.builder()
                    .order(order)
                    .product(product)
                    .title(product.getTitle())
                    .imageUrl(primaryImage)
                    .unitPrice(unitPrice)
                    .quantity(quantity)
                    .subtotal(lineSubtotal)
                    .build());

            subtotal = subtotal.add(lineSubtotal);
        }

        BigDecimal discount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal shippingFee = calculateShippingFee(subtotal);
        BigDecimal total = subtotal.subtract(discount).add(shippingFee).setScale(2, RoundingMode.HALF_UP);

        order.setItems(orderItems);
        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setTotal(total);

        productRepository.saveAll(productsToUpdate);
        Order savedOrder = orderRepository.save(order);
        return orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getOrdersForUser(String userId) {
        Long usrId = IdUtils.parseId(userId, "User");
        return orderRepository.findByUserIdOrderByCreatedAtDesc(usrId).stream()
                .map(orderMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getOrdersForUser(String userId, Pageable pageable) {
        Long usrId = IdUtils.parseId(userId, "User");
        return orderRepository.findByUserIdOrderByCreatedAtDesc(usrId, pageable)
                .map(orderMapper::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse getOrderById(String orderId, String requesterId, boolean isAdmin) {
        Order order = findOrderAccessibleBy(orderId, requesterId, isAdmin);
        return orderMapper.toResponse(order);
    }

    @Override
    @Transactional
    public OrderResponse cancelOrder(String orderId, String requesterId, boolean isAdmin) {
        Order order = findOrderAccessibleBy(orderId, requesterId, isAdmin);
        if (order.getOrderStatus() == OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already cancelled");
        }
        if (!order.getOrderStatus().isCancellableByCustomer()) {
            throw new BadRequestException("Orders in status " + order.getOrderStatus() + " can no longer be cancelled");
        }

        restoreInventory(order);
        order.setOrderStatus(OrderStatus.CANCELLED);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrderResponse> getAllOrders(OrderStatus statusFilter, Pageable pageable) {
        Page<Order> orders = statusFilter != null
                ? orderRepository.findByOrderStatusOrderByCreatedAtDesc(statusFilter, pageable)
                : orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        return orders.map(orderMapper::toResponse);
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(String orderId, OrderStatus targetStatus) {
        Long ordId = IdUtils.parseId(orderId, "Order");
        Order order = orderRepository.findById(ordId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        if (order.getOrderStatus() == targetStatus) {
            return orderMapper.toResponse(order);
        }

        if (!order.getOrderStatus().canTransitionTo(targetStatus)) {
            throw new BadRequestException("Cannot transition order from " + order.getOrderStatus() + " to " + targetStatus);
        }

        if (targetStatus == OrderStatus.CANCELLED) {
            restoreInventory(order);
        }

        order.setOrderStatus(targetStatus);
        return orderMapper.toResponse(orderRepository.save(order));
    }

    private Order findOrderAccessibleBy(String orderId, String requesterId, boolean isAdmin) {
        Long ordId = IdUtils.parseId(orderId, "Order");
        Order order = orderRepository.findById(ordId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));
        String ownerId = order.getUser() != null ? String.valueOf(order.getUser().getId()) : "";
        if (!isAdmin && !ownerId.equals(requesterId)) {
            throw new ForbiddenException("You do not have permission to access this order");
        }
        return order;
    }

    private void restoreInventory(Order order) {
        if (order.getItems() == null) {
            return;
        }
        List<Product> productsToRestore = new ArrayList<>();
        for (OrderItem item : order.getItems()) {
            Product productRef = item.getProduct();
            if (productRef == null || productRef.getId() == null) {
                continue;
            }
            productRepository.findById(productRef.getId()).ifPresent(product -> {
                int current = product.getStockQuantity() != null ? product.getStockQuantity() : 0;
                int restored = current + item.getQuantity();
                product.setStockQuantity(restored);
                product.setInStock(restored > 0);
                productsToRestore.add(product);
            });
        }
        if (!productsToRestore.isEmpty()) {
            productRepository.saveAll(productsToRestore);
        }
    }

    private BigDecimal calculateShippingFee(BigDecimal subtotal) {
        BigDecimal threshold = appProperties.getOrder().getFreeShippingThreshold();
        if (threshold != null && subtotal.compareTo(threshold) >= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return appProperties.getOrder().getStandardShippingFee().setScale(2, RoundingMode.HALF_UP);
    }

    private String generateOrderNumber(Instant timestamp) {
        String datePart = ORDER_DATE_FORMAT.format(timestamp);
        String randomSuffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "STH-" + datePart + "-" + randomSuffix;
    }
}
