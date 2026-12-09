package com.stayhe.api.controller;

import com.stayhe.api.dto.ProductResponse;
import com.stayhe.api.dto.UserResponse;
import com.stayhe.api.security.UserPrincipal;
import com.stayhe.api.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Customer wishlist endpoints.
 */
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getWishlist(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(userService.getWishlist(principal.getId()));
    }

    @PostMapping("/{productId}")
    public ResponseEntity<UserResponse> addToWishlist(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        return ResponseEntity.ok(userService.addToWishlist(principal.getId(), productId));
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<UserResponse> removeFromWishlist(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String productId) {
        return ResponseEntity.ok(userService.removeFromWishlist(principal.getId(), productId));
    }
}
