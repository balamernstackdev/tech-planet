import type { InventoryItem, InventoryMovement } from '../types/inventory';

const mockInventory: InventoryItem[] = [
  { productId: 'p1', sku: 'SKU-001', productName: 'Dell Inspiron 15', currentStock: 24, reservedStock: 3, availableStock: 21, lowStockThreshold: 10, status: 'IN_STOCK', lastUpdated: '2026-09-18' },
  { productId: 'p2', sku: 'SKU-002', productName: 'Logitech MX Master 3S', currentStock: 8, reservedStock: 0, availableStock: 8, lowStockThreshold: 15, status: 'LOW_STOCK', lastUpdated: '2026-09-18' },
  { productId: 'p3', sku: 'SKU-003', productName: 'HP Pavilion 14', currentStock: 0, reservedStock: 0, availableStock: 0, lowStockThreshold: 5, status: 'OUT_OF_STOCK', lastUpdated: '2026-09-17' },
];

const mockMovements: InventoryMovement[] = [
  { id: 'm1', productId: 'p1', sku: 'SKU-001', type: 'ADD', quantity: 20, before: 4, after: 24, reason: 'Purchase', user: 'Admin', date: '2026-09-18' }
];

export const inventoryService = {
  async getInventory(): Promise<InventoryItem[]> {
    return new Promise(resolve => setTimeout(() => resolve(mockInventory), 400));
  },
  
  async getInventoryItem(productId: string): Promise<InventoryItem | null> {
    return new Promise(resolve => setTimeout(() => resolve(mockInventory.find(i => i.productId === productId) || null), 300));
  },

  async adjustStock(_productId: string, _data: any): Promise<void> {
    return new Promise(resolve => setTimeout(() => resolve(), 600));
  },

  async getMovements(productId?: string): Promise<InventoryMovement[]> {
    return new Promise(resolve => setTimeout(() => resolve(
      productId ? mockMovements.filter(m => m.productId === productId) : mockMovements
    ), 400));
  }
};
