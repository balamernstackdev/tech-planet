import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { CheckoutState, CheckoutStep, ContactInfo } from '../types/checkout';
import { storage } from '../utils/storage';

interface CheckoutContextType extends CheckoutState {
  setStep: (step: CheckoutStep) => void;
  setContactInfo: (info: ContactInfo) => void;
  setAddress: (id: string) => void;
  setBillingAddress: (id: string, sameAsShipping: boolean) => void;
  setDeliveryMethod: (id: string) => void;
  setPaymentMethod: (id: string) => void;
  setTermsAccepted: (accepted: boolean) => void;
  verifyPincode: (pincode: string, isValid: boolean) => void;
  setLoyaltyPointsToRedeem: (points: number) => void;
  resetCheckout: () => void;
}

const CheckoutContext = createContext<CheckoutContextType | undefined>(undefined);

const CHECKOUT_STORAGE_KEY = 'ecommerce_checkout_state_v1';

const defaultState: CheckoutState = {
  currentStep: 'ADDRESS',
  selectedAddressId: null,
  billingAddressId: null,
  sameAsShipping: true,
  deliveryMethodId: null,
  paymentMethodId: null,
  termsAccepted: false,
  pincodeVerified: false,
  pincode: '',
  contactInfo: null,
  loyaltyPointsToRedeem: 0,
};

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CheckoutState>(defaultState);

  useEffect(() => {
    // Load safe checkout preferences (no payment data, no sensitive steps)
    const stored = storage.get<Partial<CheckoutState>>(CHECKOUT_STORAGE_KEY, {});
    setState(prev => ({
      ...prev,
      selectedAddressId: stored.selectedAddressId || null,
      billingAddressId: stored.billingAddressId || null,
      sameAsShipping: stored.sameAsShipping ?? true,
      deliveryMethodId: stored.deliveryMethodId || null,
      pincode: stored.pincode || '',
      pincodeVerified: stored.pincodeVerified || false,
      contactInfo: stored.contactInfo || null,
      loyaltyPointsToRedeem: stored.loyaltyPointsToRedeem || 0,
    }));
  }, []);

  const updateState = useCallback((updates: Partial<CheckoutState>) => {
    setState(prev => {
      const next = { ...prev, ...updates };
      // Save safe preferences
      storage.set(CHECKOUT_STORAGE_KEY, {
        selectedAddressId: next.selectedAddressId,
        billingAddressId: next.billingAddressId,
        sameAsShipping: next.sameAsShipping,
        deliveryMethodId: next.deliveryMethodId,
        pincode: next.pincode,
        pincodeVerified: next.pincodeVerified,
        contactInfo: next.contactInfo,
        loyaltyPointsToRedeem: next.loyaltyPointsToRedeem,
      });
      return next;
    });
  }, []);

  const setStep = useCallback((step: CheckoutStep) => updateState({ currentStep: step }), [updateState]);
  const setContactInfo = useCallback((info: ContactInfo) => updateState({ contactInfo: info }), [updateState]);
  const setAddress = useCallback((id: string) => updateState({ selectedAddressId: id }), [updateState]);
  const setBillingAddress = useCallback((id: string, sameAsShipping: boolean) => updateState({ billingAddressId: id, sameAsShipping }), [updateState]);
  const setDeliveryMethod = useCallback((id: string) => updateState({ deliveryMethodId: id }), [updateState]);
  const setPaymentMethod = useCallback((id: string) => updateState({ paymentMethodId: id }), [updateState]);
  const setTermsAccepted = useCallback((accepted: boolean) => updateState({ termsAccepted: accepted }), [updateState]);
  const verifyPincode = useCallback((pincode: string, isValid: boolean) => updateState({ pincode, pincodeVerified: isValid }), [updateState]);
  const setLoyaltyPointsToRedeem = useCallback((points: number) => updateState({ loyaltyPointsToRedeem: points }), [updateState]);
  
  const resetCheckout = useCallback(() => {
    setState(defaultState);
    storage.remove(CHECKOUT_STORAGE_KEY);
  }, []);

  return (
    <CheckoutContext.Provider value={{
      ...state,
      setStep,
      setContactInfo,
      setAddress,
      setBillingAddress,
      setDeliveryMethod,
      setPaymentMethod,
      setTermsAccepted,
      verifyPincode,
      setLoyaltyPointsToRedeem,
      resetCheckout,
    }}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout() {
  const context = useContext(CheckoutContext);
  if (context === undefined) {
    throw new Error('useCheckout must be used within a CheckoutProvider');
  }
  return context;
}
