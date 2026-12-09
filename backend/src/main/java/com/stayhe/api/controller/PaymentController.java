package com.stayhe.api.controller;

import com.stayhe.api.dto.SandboxPaymentRequest;
import com.stayhe.api.dto.SandboxPaymentResponse;
import com.stayhe.api.security.UserPrincipal;
import com.stayhe.api.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Payment processing endpoints including sandbox checkout simulation.
 */
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/sandbox/initiate")
    public ResponseEntity<SandboxPaymentResponse> initiateSandboxPayment(
            @Valid @RequestBody SandboxPaymentRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(paymentService.initiateSandboxPayment(request, principal.getId()));
    }
}
