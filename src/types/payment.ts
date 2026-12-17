export type PaymentMethodType = 'UPI' | 'CARD' | 'NET_BANKING' | 'COD';

export interface PaymentMethod {
  id: PaymentMethodType;
  name: string;
  description: string;
}

export interface PaymentDetails {
  method: PaymentMethodType;
  // Generic fields for mock payment tracking
  upiId?: string;
  cardNumberMasked?: string;
  bankName?: string;
}
