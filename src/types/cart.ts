export interface CartItem {
  id: string; // productId + variantId
  productId: string;
  variantId?: string;
  productName: string;
  slug: string;
  brand: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
  stock: number;
  variantAttributes?: Record<string, string>;
}

export interface AppliedCoupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  discountAmount: number;
}

export interface CartState {
  items: CartItem[];
  appliedCoupon: AppliedCoupon | null;
}
