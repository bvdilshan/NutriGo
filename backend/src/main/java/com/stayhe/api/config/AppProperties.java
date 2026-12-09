package com.stayhe.api.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import java.math.BigDecimal;
import java.util.List;

/**
 * Strongly-typed configuration properties bound to the {@code app.*} namespace.
 */
@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private Security security = new Security();
    private Cors cors = new Cors();
    private Admin admin = new Admin();
    private OrderConfig order = new OrderConfig();
    private Storage storage = new Storage();

    @Getter
    @Setter
    public static class Security {
        private Jwt jwt = new Jwt();
    }

    @Getter
    @Setter
    public static class Jwt {
        private String secretKey = "";
        private long expirationMs = 86_400_000L;
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173", "http://localhost:3000");
        private List<String> allowedMethods = List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS");
        private List<String> allowedHeaders = List.of("Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With");
        private boolean allowCredentials = true;
        private long maxAgeSeconds = 3600L;
    }

    @Getter
    @Setter
    public static class Admin {
        private boolean seedEnabled = false;
        private String email = "";
        private String password = "";
        private String firstName = "Stayhe";
        private String lastName = "Admin";
    }

    @Getter
    @Setter
    public static class OrderConfig {
        private BigDecimal freeShippingThreshold = new BigDecimal("50.00");
        private BigDecimal standardShippingFee = new BigDecimal("5.99");
    }

    @Getter
    @Setter
    public static class Storage {
        private long maxImageBytes = 5_242_880L;
        private S3 s3 = new S3();
    }

    @Getter
    @Setter
    public static class S3 {
        private String bucket = "";
        private String region = "us-east-1";
        private String publicBaseUrl = "";
        private String endpoint = "";
        private String accessKey = "";
        private String secretKey = "";
        private boolean pathStyleAccess = false;
    }
}
