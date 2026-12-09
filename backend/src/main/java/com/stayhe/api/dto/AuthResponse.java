package com.stayhe.api.dto;

/**
 * Authentication response containing the signed JWT token and sanitized user profile.
 */
public record AuthResponse(
        String token,
        String tokenType,
        UserResponse user
) {
    public AuthResponse(String token, UserResponse user) {
        this(token, "Bearer", user);
    }
}
