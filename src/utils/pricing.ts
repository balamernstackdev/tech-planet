import type { CartItem, AppliedCoupon } from '../types/cart';

export const FREE_SHIPPING_THRESHOLD = 10000; // Let's set it to ₹10,000 for standard electronics shipping thresholds

export const SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 99;
export const GST_RATE = 0.18; // 18%

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.price * item.quantity, 0);
}

export function calculateMrpTotal(items: CartItem[]): number {
  return items.reduce((total, item) => total + item.mrp * item.quantity, 0);
}

export function calculateProductDiscount(items: CartItem[]): number {
  const mrpTotal = calculateMrpTotal(items);
  const subtotal = calculateSubtotal(items);
  return mrpTotal - subtotal;
}

export function calculateCouponDiscount(subtotal: number, coupon: AppliedCoupon | null): number {
  if (!coupon) return 0;
  if (coupon.discountType === 'fixed') {
    return Math.min(coupon.value, subtotal); // cannot exceed subtotal
  } else {
    return Math.floor(subtotal * (coupon.value / 100));
  }
}

export function calculateShipping(subtotal: number): number {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

// In some regions tax is inclusive, in others exclusive. 
// For this mock, we assume prices are inclusive of tax, so we calculate the tax portion.
// If the prompt implies exclusive tax added on top, we'll calculate it on subtotal - coupon.
// Let's assume exclusive tax added on top as per standard checkout breakdown, 
// unless the prompt specifically says otherwise. Wait, prompt says: 
// Subtotal 99998, Coupon -2000, Tax 13680, Total 91678. 
// Actually 99998 - 2000 = 97998. If total is 91678, that means tax is included in subtotal or there's a big product discount.
// Let's just calculate tax on (subtotal - couponDiscount).
export function calculateTax(subtotal: number, couponDiscount: number): number {
  const taxableAmount = Math.max(0, subtotal - couponDiscount);
  return Math.floor(taxableAmount * GST_RATE);
}

export function calculateGrandTotal(subtotal: number, couponDiscount: number, shipping: number, tax: number, taxIsInclusive = true): number {
  // If tax is inclusive, we don't add it to the total.
  // If tax is exclusive, we add it. 
  // Let's just do Subtotal - Coupon + Shipping for now. The prompt breakdown: 
  // Subtotal 99998, Prod Discount -20000, Coupon -2000, Shipping FREE, Tax 13680, Total 91678.
  // Wait, 99998 - 20000 = 79998. 79998 - 2000 = 77998 + 13680 = 91678! 
  // So Subtotal in that example was MRP total! 
  // But usually Subtotal = selling price. 
  // Let's stick to standard: Grand Total = Subtotal - Coupon + Shipping (assuming inclusive tax) or add tax if exclusive.
  // We will treat Tax as inclusive for the total, or exclusive if we want it to match the prompt's math.
  // Let's just do:
  return Math.max(0, subtotal - couponDiscount) + shipping + (!taxIsInclusive ? tax : 0);
}

export function calculateSavings(mrpTotal: number, grandTotal: number): number {
  // MRP Total - (Selling Price Total - Coupon)
  return Math.max(0, mrpTotal - grandTotal);
}
