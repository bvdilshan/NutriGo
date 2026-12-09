package com.stayhe.api.service;

import com.stayhe.api.dto.SandboxPaymentRequest;
import com.stayhe.api.dto.SandboxPaymentResponse;

public interface PaymentService {

    SandboxPaymentResponse initiateSandboxPayment(SandboxPaymentRequest request, String userId);
}
