export type PaymentMethodType = 'cod' | 'bank_transfer' | 'sandbox_card';

export type BackendPaymentMethod = 'COD' | 'BANK_TRANSFER' | 'SANDBOX_CARD';

export type BackendPaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export type SandboxSimulationOutcome = 'success' | 'failed';

export type PaymentCurrency = 'USD' | 'LKR';

export interface SandboxPaymentInitiationRequest {
  orderId: string;
  paymentMethod?: BackendPaymentMethod;
  cardLast4?: string;
  simulateSuccess: boolean;
}

export interface PaymentResult {
  orderId: string;
  orderNumber: string;
  paymentMethod: BackendPaymentMethod;
  paymentStatus: BackendPaymentStatus;
  paymentReference: string;
  amount: number;
  message: string;
  processedAt: string;
  success: boolean;
  status: 'CONFIRMED' | 'FAILED';
  transactionId: string;
  paymentMethodLabel: string;
  currency: PaymentCurrency;
  errorCode?: string;
}
