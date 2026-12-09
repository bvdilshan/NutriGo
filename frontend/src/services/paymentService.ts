import { httpRequest } from './api';
import {
  BackendPaymentMethod,
  BackendPaymentStatus,
  PaymentCurrency,
  PaymentResult,
  SandboxPaymentInitiationRequest,
} from '../types/payment';

interface BackendSandboxPaymentResponse {
  orderId: string;
  orderNumber: string;
  paymentMethod: BackendPaymentMethod;
  paymentStatus: BackendPaymentStatus;
  paymentReference: string;
  amount: number;
  message: string;
  processedAt: string;
}

/**
 * Payment service wired directly to Spring Boot POST /api/payments/sandbox/initiate.
 */
export const paymentService = {
  async initiateSandboxPayment(
    request: SandboxPaymentInitiationRequest,
    currency: PaymentCurrency = 'USD'
  ): Promise<PaymentResult> {
    const res = await httpRequest<BackendSandboxPaymentResponse>(
      '/payments/sandbox/initiate',
      {
        method: 'POST',
        body: JSON.stringify(request),
      }
    );

    const succeeded = res.paymentStatus === 'PAID';
    return {
      ...res,
      success: succeeded,
      status: succeeded ? 'CONFIRMED' : 'FAILED',
      transactionId: res.paymentReference,
      paymentMethodLabel:
        res.paymentMethod === 'BANK_TRANSFER'
          ? 'Bank Transfer'
          : 'Online Card - Sandbox',
      currency,
      errorCode: succeeded ? undefined : 'SANDBOX_PAYMENT_DECLINED',
    };
  },
};
