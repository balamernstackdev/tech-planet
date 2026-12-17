export type CouponDiscountType = 'PERCENTAGE' | 'FIXED';
export type CouponScope = 'ALL_PRODUCTS' | 'PRODUCTS' | 'CATEGORIES' | 'BRANDS' | 'VENDOR';
export type CouponStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'EXPIRED' | 'DISABLED';

export interface Coupon {
  id: string;
  code: string;
  name: string;
  description?: string;
  discountType: CouponDiscountType;
  discountValue: number;
  maximumDiscount?: number;
  minimumOrderValue?: number;
  maximumOrderValue?: number;
  scope: CouponScope;
  targetIds?: string[];
  status: CouponStatus;
  startsAt: string;
  expiresAt: string;
  usageLimit?: number;
  usageCount: number;
  perCustomerLimit?: number;
  firstOrderOnly?: boolean;
  allowCombination?: boolean;
  excludeSaleItems?: boolean;
  createdAt: string;
}
