export type CheckoutStep = 'ADDRESS' | 'DELIVERY' | 'REVIEW' | 'PAYMENT' | 'CONFIRMATION';

export interface ContactInfo {
  fullName: string;
  email: string;
  phone: string;
}

export interface DeliveryMethod {
  id: string;
  name: string;
  duration: string;
  price: number;
}

export interface CheckoutState {
  currentStep: CheckoutStep;
  selectedAddressId: string | null;
  billingAddressId: string | null;
  sameAsShipping: boolean;
  deliveryMethodId: string | null;
  paymentMethodId: string | null;
  termsAccepted: boolean;
  pincodeVerified: boolean;
  pincode: string;
  contactInfo: ContactInfo | null;
  loyaltyPointsToRedeem: number;
}
