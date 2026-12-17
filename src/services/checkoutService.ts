import { apiClient } from '../lib/apiClient';

export interface CheckoutValidationRequest {
  addressId?: string;
  deliveryMethod: string;
  couponCode?: string;
}

export interface CheckoutValidationResponse {
  items: any[];
  totals: {
    subtotal: number;
    productDiscount: number;
    couponDiscount: number;
    shipping: number;
    tax: number;
    grandTotal: number;
  };
  coupon: any | null;
  addressSnapshot: any | null;
  deliveryMethod: string;
}

export const checkoutService = {
  validateCheckout: async (payload: CheckoutValidationRequest): Promise<CheckoutValidationResponse> => {
    const response = await apiClient.post('/checkout/validate', payload);
    return response.data.data;
  },

  getDeliveryMethods: async () => {
    // Return mock options that map to STANDARD and EXPRESS
    return [
      { id: 'STANDARD', name: 'Standard Delivery', duration: '3-5 Business Days', price: 99 },
      { id: 'EXPRESS', name: 'Express Delivery', duration: '1-2 Business Days', price: 199 }
    ];
  }
};
