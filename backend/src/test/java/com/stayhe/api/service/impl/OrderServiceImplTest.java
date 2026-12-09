package com.stayhe.api.service.impl;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.dto.AddressDto;
import com.stayhe.api.dto.OrderItemRequest;
import com.stayhe.api.dto.OrderRequest;
import com.stayhe.api.dto.OrderResponse;
import com.stayhe.api.exception.BadRequestException;
import com.stayhe.api.exception.ForbiddenException;
import com.stayhe.api.mapper.AddressMapper;
import com.stayhe.api.mapper.OrderMapper;
import com.stayhe.api.model.Order;
import com.stayhe.api.model.OrderItem;
import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;
import com.stayhe.api.model.Product;
import com.stayhe.api.model.User;
import com.stayhe.api.repository.OrderRepository;
import com.stayhe.api.repository.ProductRepository;
import com.stayhe.api.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceImplTest {

    @Mock
    private OrderRepository orderRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private UserRepository userRepository;

    private OrderServiceImpl orderService;

    @BeforeEach
    void setUp() {
        AddressMapper addressMapper = new AddressMapper();
        OrderMapper orderMapper = new OrderMapper(addressMapper);
        AppProperties properties = new AppProperties();
        properties.getOrder().setFreeShippingThreshold(new BigDecimal("50.00"));
        properties.getOrder().setStandardShippingFee(new BigDecimal("5.99"));
        orderService = new OrderServiceImpl(
                orderRepository, productRepository, userRepository, addressMapper, orderMapper, properties);
    }

    @Test
    void createOrder_computesTotalsDecrementsStockAndAppliesShipping() {
        User user = User.builder().id(1L).email("jane@stayhe.com").firstName("Jane").lastName("Doe").build();
        Product bowl = Product.builder()
                .id(10L)
                .title("Avocado Quinoa Bowl")
                .price(new BigDecimal("14.50"))
                .stockQuantity(10)
                .inStock(true)
                .imageUrls(List.of("https://cdn.stayhe.com/products/img-1.jpg"))
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(bowl));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(100L);
            return o;
        });

        AddressDto billing = new AddressDto(
                "Jane Doe", null, "123 Green St", null, "Austin", "TX", "78701", "USA", "555-0100", "jane@stayhe.com");
        OrderRequest request = new OrderRequest(
                List.of(new OrderItemRequest("10", 2)),
                billing,
                null,
                "Leave at door",
                PaymentMethod.SANDBOX_CARD
        );

        OrderResponse response = orderService.createOrder(request, "1");

        assertThat(response.id()).isEqualTo("100");
        assertThat(response.userId()).isEqualTo("1");
        assertThat(response.orderStatus()).isEqualTo(OrderStatus.ORDER_RECEIVED);
        assertThat(response.paymentStatus()).isEqualTo(PaymentStatus.PENDING);
        assertThat(response.subtotal()).isEqualByComparingTo("29.00");
        assertThat(response.shippingFee()).isEqualByComparingTo("5.99");
        assertThat(response.total()).isEqualByComparingTo("34.99");
        assertThat(response.shippingAddress().fullName()).isEqualTo("Jane Doe");
        assertThat(bowl.getStockQuantity()).isEqualTo(8);
    }

    @Test
    void createOrder_rejectsInsufficientStock() {
        User user = User.builder().id(1L).email("jane@stayhe.com").firstName("Jane").lastName("Doe").build();
        Product bowl = Product.builder()
                .id(10L)
                .title("Avocado Quinoa Bowl")
                .price(new BigDecimal("14.50"))
                .stockQuantity(1)
                .inStock(true)
                .build();

        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(productRepository.findById(10L)).thenReturn(Optional.of(bowl));

        AddressDto billing = new AddressDto(
                "Jane Doe", null, "123 Green St", null, "Austin", "TX", "78701", "USA", "555-0100", "jane@stayhe.com");
        OrderRequest request = new OrderRequest(
                List.of(new OrderItemRequest("10", 3)),
                billing,
                null,
                null,
                PaymentMethod.COD
        );

        assertThatThrownBy(() -> orderService.createOrder(request, "1"))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Insufficient stock");
    }

    @Test
    void updateOrderStatus_enforcesFulfillmentProgression() {
        User user = User.builder().id(1L).build();
        Order order = Order.builder()
                .id(50L)
                .user(user)
                .orderStatus(OrderStatus.ORDER_RECEIVED)
                .build();

        when(orderRepository.findById(50L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThatThrownBy(() -> orderService.updateOrderStatus("50", OrderStatus.DELIVERED))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Cannot transition");

        OrderResponse processing = orderService.updateOrderStatus("50", OrderStatus.PROCESSING);
        assertThat(processing.orderStatus()).isEqualTo(OrderStatus.PROCESSING);

        OrderResponse onTheWay = orderService.updateOrderStatus("50", OrderStatus.ON_THE_WAY);
        assertThat(onTheWay.orderStatus()).isEqualTo(OrderStatus.ON_THE_WAY);

        OrderResponse delivered = orderService.updateOrderStatus("50", OrderStatus.DELIVERED);
        assertThat(delivered.orderStatus()).isEqualTo(OrderStatus.DELIVERED);
    }

    @Test
    void cancelOrder_restoresStockAndRejectsUnauthorizedUser() {
        User owner = User.builder().id(1L).build();
        Product product = Product.builder()
                .id(10L)
                .stockQuantity(5)
                .inStock(true)
                .build();

        Order order = Order.builder()
                .id(50L)
                .user(owner)
                .orderStatus(OrderStatus.ORDER_RECEIVED)
                .items(List.of(OrderItem.builder().product(product).quantity(2).build()))
                .build();

        when(orderRepository.findById(50L)).thenReturn(Optional.of(order));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        assertThatThrownBy(() -> orderService.cancelOrder("50", "2", false))
                .isInstanceOf(ForbiddenException.class);

        OrderResponse cancelled = orderService.cancelOrder("50", "1", false);
        assertThat(cancelled.orderStatus()).isEqualTo(OrderStatus.CANCELLED);
        assertThat(product.getStockQuantity()).isEqualTo(7);
    }
}
