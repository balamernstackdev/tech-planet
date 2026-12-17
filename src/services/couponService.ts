import type { Coupon, CouponStatus } from '../types/coupon';
import type { PaginatedResponse } from '../types/api';

export interface CouponFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  scope?: string;
}

let mockCoupons: Coupon[] = [
  { 
    id: 'c1', 
    code: 'WELCOME50', 
    name: 'Welcome 50% Off',
    description: 'First order discount for new customers.',
    discountType: 'PERCENTAGE', 
    discountValue: 50, 
    minimumOrderValue: 1000, 
    maximumDiscount: 500, 
    startsAt: new Date(Date.now() - 86400000).toISOString(), 
    expiresAt: new Date(Date.now() + 86400000 * 30).toISOString(), 
    usageLimit: 1000, 
    usageCount: 450, 
    perCustomerLimit: 1, 
    status: 'ACTIVE', 
    scope: 'ALL_PRODUCTS',
    firstOrderOnly: true,
    createdAt: new Date().toISOString()
  },
  { 
    id: 'c2', 
    code: 'FLAT200', 
    name: 'Flat ₹200 Off',
    description: 'Save ₹200 on orders above ₹999.',
    discountType: 'FIXED', 
    discountValue: 200, 
    minimumOrderValue: 999, 
    startsAt: new Date(Date.now() - 86400000 * 10).toISOString(), 
    expiresAt: new Date(Date.now() + 86400000 * 20).toISOString(), 
    usageCount: 120, 
    status: 'ACTIVE', 
    scope: 'ALL_PRODUCTS',
    createdAt: new Date().toISOString()
  },
  { 
    id: 'c3', 
    code: 'TECHFEST25', 
    name: 'Techfest Gadget Sale',
    description: '25% off on selected categories.',
    discountType: 'PERCENTAGE', 
    discountValue: 25, 
    maximumDiscount: 2000,
    startsAt: new Date(Date.now() + 86400000).toISOString(), // Starts tomorrow
    expiresAt: new Date(Date.now() + 86400000 * 15).toISOString(), 
    usageCount: 0, 
    status: 'SCHEDULED', 
    scope: 'CATEGORIES',
    targetIds: ['cat1', 'cat2'], // E.g., Laptops, Smartphones
    createdAt: new Date().toISOString()
  }
];

export const couponService = {
  getAdminCoupons: async (filters: CouponFilters = {}): Promise<PaginatedResponse<Coupon>> => {
    return new Promise(resolve => setTimeout(() => {
      let result = [...mockCoupons];
      
      if (filters.search) {
        const q = filters.search.toLowerCase();
        result = result.filter(c => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
      }
      if (filters.status) result = result.filter(c => c.status === filters.status);
      if (filters.type) result = result.filter(c => c.discountType === filters.type);
      if (filters.scope) result = result.filter(c => c.scope === filters.scope);

      const page = filters.page || 1;
      const limit = filters.limit || 10;
      const startIndex = (page - 1) * limit;
      const paginatedData = result.slice(startIndex, startIndex + limit);

      resolve({
        success: true,
        message: 'Success',
        data: paginatedData,
        meta: { total: result.length, page, limit, totalPages: Math.ceil(result.length / limit) }
      });
    }, 400));
  },

  getCouponById: async (id: string): Promise<Coupon | null> => {
    return new Promise(resolve => setTimeout(() => resolve(mockCoupons.find(c => c.id === id) || null), 200));
  },

  createCoupon: async (data: any) => {
    return new Promise((resolve, reject) => setTimeout(() => {
      if (mockCoupons.some(c => c.code.toUpperCase() === data.code.toUpperCase())) {
        return reject(new Error('Coupon code already exists.'));
      }
      const newCoupon: Coupon = {
        ...data,
        id: `cpn_${Date.now()}`,
        code: data.code.toUpperCase(),
        usageCount: 0,
        createdAt: new Date().toISOString()
      };
      mockCoupons.push(newCoupon);
      resolve(newCoupon);
    }, 500));
  },

  updateCoupon: async (id: string, data: any) => {
    return new Promise((resolve, reject) => setTimeout(() => {
      const idx = mockCoupons.findIndex(c => c.id === id);
      if (idx > -1) {
        if (data.code && mockCoupons.some(c => c.id !== id && c.code.toUpperCase() === data.code.toUpperCase())) {
          return reject(new Error('Coupon code already exists.'));
        }
        mockCoupons[idx] = { ...mockCoupons[idx], ...data };
        resolve(mockCoupons[idx]);
      } else {
        reject(new Error('Coupon not found'));
      }
    }, 500));
  },

  deleteCoupon: async (id: string) => {
    return new Promise((resolve, reject) => setTimeout(() => {
      const coupon = mockCoupons.find(c => c.id === id);
      if (!coupon) return reject(new Error('Coupon not found'));
      
      if (coupon.usageCount > 0) {
        // Soft delete / Archive
        coupon.status = 'DISABLED';
      } else {
        mockCoupons = mockCoupons.filter(c => c.id !== id);
      }
      resolve(true);
    }, 500));
  },

  bulkUpdateStatus: async (ids: string[], status: CouponStatus) => {
    return new Promise(resolve => setTimeout(() => {
      if (status === 'DISABLED' || status === 'EXPIRED') {
        mockCoupons = mockCoupons.map(c => ids.includes(c.id) ? { ...c, status } : c);
      } else if (status === 'ACTIVE') {
        mockCoupons = mockCoupons.map(c => ids.includes(c.id) ? { ...c, status } : c);
      } else if (status === 'DRAFT' as any) { // Pseudo status for hard delete in mock
        mockCoupons = mockCoupons.filter(c => !ids.includes(c.id) || c.usageCount > 0);
      }
      resolve(true);
    }, 500));
  },

  validateCoupon: async (code: string, cartSubtotal: number): Promise<{ isValid: boolean; discountAmount: number; coupon?: Coupon; error?: string }> => {
    return new Promise(resolve => setTimeout(() => {
      const coupon = mockCoupons.find(c => c.code === code.toUpperCase());
      
      if (!coupon) return resolve({ isValid: false, discountAmount: 0, error: 'Invalid coupon code.' });
      if (coupon.status !== 'ACTIVE') return resolve({ isValid: false, discountAmount: 0, error: 'Coupon is not active.' });
      
      const now = new Date();
      if (new Date(coupon.startsAt) > now) return resolve({ isValid: false, discountAmount: 0, error: 'Coupon is not valid yet.' });
      if (new Date(coupon.expiresAt) < now) return resolve({ isValid: false, discountAmount: 0, error: 'Coupon has expired.' });
      
      if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
        return resolve({ isValid: false, discountAmount: 0, error: 'Coupon usage limit reached.' });
      }

      if (coupon.minimumOrderValue && cartSubtotal < coupon.minimumOrderValue) {
        return resolve({ isValid: false, discountAmount: 0, error: `Minimum order value of ₹${coupon.minimumOrderValue} not met.` });
      }
      if (coupon.maximumOrderValue && cartSubtotal > coupon.maximumOrderValue) {
        return resolve({ isValid: false, discountAmount: 0, error: `Maximum order value of ₹${coupon.maximumOrderValue} exceeded.` });
      }

      let discount = 0;
      if (coupon.discountType === 'FIXED') {
        discount = coupon.discountValue;
      } else if (coupon.discountType === 'PERCENTAGE') {
        discount = (cartSubtotal * coupon.discountValue) / 100;
        if (coupon.maximumDiscount && discount > coupon.maximumDiscount) {
          discount = coupon.maximumDiscount;
        }
      }

      // Ensure discount doesn't exceed subtotal
      discount = Math.min(discount, cartSubtotal);

      resolve({ isValid: true, discountAmount: Math.round(discount), coupon });
    }, 300));
  }
};
