import { apiClient } from '../lib/apiClient';

export type PaymentStatus = 'CREATED' | 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED' | 'CANCELLED' | 'REFUNDED';

export interface PaymentSession {
  id: string;
  orderId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
}

export interface PaymentProvider {
  createPaymentSession(orderId: string): Promise<PaymentSession>;
  verifyPayment(paymentId: string): Promise<PaymentSession>;
  getPaymentStatus(paymentId: string): Promise<PaymentSession>;
  cancelPayment(paymentId: string): Promise<PaymentSession>;
}

export const paymentService = {
  createPayment: async (orderId: string) => {
    const response = await apiClient.post('/payments/create', { orderId });
    return response.data.data;
  },

  // Webhook is usually called server-to-server, but we can trigger it in dev if needed
  triggerMockWebhook: async (payload: any) => {
    const response = await apiClient.post('/payments/webhook', payload);
    return response.data;
  }
};

// ============================================================================
// MOCK PAYMENT PROVIDER
// ============================================================================
// When a real gateway (e.g. Razorpay, Stripe) is configured, we will swap this out.

export const mockPaymentProvider: PaymentProvider = {
  createPaymentSession: async (orderId: string): Promise<PaymentSession> => {
    // In a real app, this calls POST /api/payments/create
    console.log(`[MockProvider] Creating session for order ${orderId}`);
    return new Promise((resolve) => setTimeout(() => resolve({
      id: `pay_${Date.now()}`,
      orderId,
      amount: 0, // In mock, we don't care about the amount
      currency: 'INR',
      status: 'CREATED'
    }), 800));
  },

  verifyPayment: async (paymentId: string): Promise<PaymentSession> => {
    // In a real app, this calls POST /api/payments/verify
    console.log(`[MockProvider] Verifying payment ${paymentId}`);
    return new Promise((resolve) => setTimeout(() => resolve({
      id: paymentId,
      orderId: 'mock_order_id',
      amount: 0,
      currency: 'INR',
      status: 'SUCCESS'
    }), 1200));
  },

  getPaymentStatus: async (paymentId: string): Promise<PaymentSession> => {
    // In a real app, this calls GET /api/payments/:id/status
    return new Promise((resolve) => setTimeout(() => resolve({
      id: paymentId,
      orderId: 'mock_order_id',
      amount: 0,
      currency: 'INR',
      status: 'SUCCESS'
    }), 500));
  },

  cancelPayment: async (paymentId: string): Promise<PaymentSession> => {
    console.log(`[MockProvider] Cancelling payment ${paymentId}`);
    return new Promise((resolve) => setTimeout(() => resolve({
      id: paymentId,
      orderId: 'mock_order_id',
      amount: 0,
      currency: 'INR',
      status: 'CANCELLED'
    }), 500));
  }
};
