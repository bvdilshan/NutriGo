package com.stayhe.api.controller;

import com.stayhe.api.config.AppProperties;
import com.stayhe.api.config.SecurityConfig;
import com.stayhe.api.dto.OrderResponse;
import com.stayhe.api.dto.ProductFilterParams;
import com.stayhe.api.dto.UserResponse;
import com.stayhe.api.exception.GlobalExceptionHandler;
import com.stayhe.api.model.OrderStatus;
import com.stayhe.api.model.PaymentMethod;
import com.stayhe.api.model.PaymentStatus;
import com.stayhe.api.model.Role;
import com.stayhe.api.model.User;
import com.stayhe.api.security.JwtAuthenticationFilter;
import com.stayhe.api.security.JwtService;
import com.stayhe.api.security.RestAccessDeniedHandler;
import com.stayhe.api.security.RestAuthenticationEntryPoint;
import com.stayhe.api.security.UserPrincipal;
import com.stayhe.api.service.AuthService;
import com.stayhe.api.service.OrderService;
import com.stayhe.api.service.ProductService;
import com.stayhe.api.service.ReviewService;
import com.stayhe.api.service.StorageService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        AuthController.class,
        ProductController.class,
        AdminOrderController.class,
        AdminImageController.class
})
@Import({
        SecurityConfig.class,
        JwtService.class,
        JwtAuthenticationFilter.class,
        RestAuthenticationEntryPoint.class,
        RestAccessDeniedHandler.class,
        GlobalExceptionHandler.class,
        SecurityAndValidationWebMvcTest.PropsConfig.class
})
class SecurityAndValidationWebMvcTest {

    @EnableConfigurationProperties(AppProperties.class)
    static class PropsConfig {
    }

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private UserDetailsService userDetailsService;
    @MockitoBean
    private AuthService authService;
    @MockitoBean
    private ProductService productService;
    @MockitoBean
    private ReviewService reviewService;
    @MockitoBean
    private OrderService orderService;
    @MockitoBean
    private StorageService storageService;

    @Test
    void publicProductList_isAccessibleWithoutToken() throws Exception {
        when(productService.getProducts(any(ProductFilterParams.class), any(Pageable.class)))
                .thenReturn(Page.empty());

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk());
    }

    @Test
    void authMe_requiresJwtAndReturnsStandardized401WhenMissing() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401))
                .andExpect(jsonPath("$.error").value("Unauthorized"))
                .andExpect(jsonPath("$.path").value("/api/auth/me"))
                .andExpect(jsonPath("$.timestamp").exists());
    }

    @Test
    void authMe_succeedsWithValidJwt() throws Exception {
        User user = User.builder()
                .id(1L)
                .email("customer@stayhe.com")
                .firstName("Sam")
                .lastName("Lee")
                .passwordHash("encoded")
                .role(Role.ROLE_USER)
                .build();
        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);

        when(userDetailsService.loadUserByUsername("customer@stayhe.com")).thenReturn(principal);
        when(authService.getCurrentUser("customer@stayhe.com")).thenReturn(
                new UserResponse("1", "Sam", "Lee", "customer@stayhe.com", null, Role.ROLE_USER,
                        null, null, null, List.of(), Instant.now())
        );

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("customer@stayhe.com"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void adminOrderStatusUpdate_forbidsRoleUserAndAllowsRoleAdmin() throws Exception {
        User regularUser = User.builder()
                .id(1L).email("user@stayhe.com").passwordHash("hash").role(Role.ROLE_USER).build();
        UserPrincipal userPrincipal = new UserPrincipal(regularUser);
        String userToken = jwtService.generateToken(userPrincipal);

        User adminUser = User.builder()
                .id(2L).email("admin@stayhe.com").passwordHash("hash").role(Role.ROLE_ADMIN).build();
        UserPrincipal adminPrincipal = new UserPrincipal(adminUser);
        String adminToken = jwtService.generateToken(adminPrincipal);

        when(userDetailsService.loadUserByUsername("user@stayhe.com")).thenReturn(userPrincipal);
        when(userDetailsService.loadUserByUsername("admin@stayhe.com")).thenReturn(adminPrincipal);
        when(orderService.updateOrderStatus(eq("100"), eq(OrderStatus.PROCESSING))).thenReturn(
                new OrderResponse("100", "STH-20261209-001", "1", List.of(), null, null, null,
                        PaymentMethod.SANDBOX_CARD, PaymentStatus.PAID, "SBX-1",
                        OrderStatus.PROCESSING, BigDecimal.TEN, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.TEN,
                        Instant.now(), Instant.now())
        );

        String body = "{\"orderStatus\":\"PROCESSING\"}";

        mockMvc.perform(patch("/api/admin/orders/100/status")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(jsonPath("$.path").value("/api/admin/orders/100/status"));

        mockMvc.perform(patch("/api/admin/orders/100/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderStatus").value("PROCESSING"));
    }

    @Test
    void adminImageDelete_acceptsS3KeyPath() throws Exception {
        User adminUser = User.builder()
                .id(2L).email("admin@stayhe.com").passwordHash("hash").role(Role.ROLE_ADMIN).build();
        UserPrincipal adminPrincipal = new UserPrincipal(adminUser);
        String adminToken = jwtService.generateToken(adminPrincipal);

        when(userDetailsService.loadUserByUsername("admin@stayhe.com")).thenReturn(adminPrincipal);

        mockMvc.perform(delete("/api/admin/images/products/abc-123.png")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        verify(storageService).deleteImageByUrlOrKey("products/abc-123.png");
    }

    @Test
    void register_returnsValidationErrorsForInvalidPayload() throws Exception {
        String invalidPayload = "{\"firstName\":\"\",\"lastName\":\"Doe\",\"email\":\"not-an-email\",\"password\":\"123\"}";

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.validationErrors.firstName").exists())
                .andExpect(jsonPath("$.validationErrors.email").exists())
                .andExpect(jsonPath("$.validationErrors.password").exists());
    }

    @Test
    void corsPreflight_allowsConfiguredOrigin() throws Exception {
        mockMvc.perform(options("/api/products")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }
}
