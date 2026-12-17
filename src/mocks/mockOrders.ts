import type { Order } from '../types/order';

export const mockOrders: Order[] = [
  {
    id: 'ORD-00124',
    userId: 'usr_mock_123',
    createdAt: '2026-09-18T10:30:00Z',
    status: 'DELIVERED',
    items: [
      {
        id: 'item_1',
        productId: 'p1',
        productName: 'ASUS ROG Strix G16',
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=600',
        price: 89999,
        quantity: 1,
        variantAttributes: { 'RAM': '16GB', 'Storage': '1TB' }
      }
    ],
    subtotal: 89999,
    discount: 0,
    shipping: 0,
    tax: 16199,
    total: 89999,
    shippingAddressId: 'addr_1',
    billingAddressId: 'addr_1',
    paymentMethod: 'Credit Card',
    paymentStatus: 'PAID'
  },
  {
    id: 'ORD-00125',
    userId: 'usr_mock_123',
    createdAt: '2026-09-15T14:20:00Z',
    status: 'SHIPPED',
    items: [
      {
        id: 'item_2',
        productId: 'p4',
        productName: 'Logitech MX Master 3S',
        image: 'https://images.unsplash.com/photo-1527814050087-17935E7BEF3B?auto=format&fit=crop&q=80&w=600',
        price: 4999,
        quantity: 1
      }
    ],
    subtotal: 4999,
    discount: 0,
    shipping: 99,
    tax: 900,
    total: 5098,
    shippingAddressId: 'addr_1',
    billingAddressId: 'addr_1',
    paymentMethod: 'UPI',
    paymentStatus: 'PAID'
  }
];
