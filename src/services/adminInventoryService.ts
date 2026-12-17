import type { InventoryItem, InventoryMovement } from '../types/inventory';

// Mock in-memory state for admin
let adminInventory: InventoryItem[] = [
  { productId: 'p1', sku: 'SKU-001', productName: 'Dell Inspiron 15', currentStock: 24, reservedStock: 3, availableStock: 21, lowStockThreshold: 10, status: 'IN_STOCK', lastUpdated: new Date().toISOString() },
  { productId: 'p2', sku: 'SKU-002', productName: 'Logitech MX Master 3S', currentStock: 8, reservedStock: 0, availableStock: 8, lowStockThreshold: 15, status: 'LOW_STOCK', lastUpdated: new Date().toISOString() },
  { productId: 'p3', sku: 'SKU-003', productName: 'HP Pavilion 14', currentStock: 0, reservedStock: 0, availableStock: 0, lowStockThreshold: 5, status: 'OUT_OF_STOCK', lastUpdated: new Date().toISOString() },
];

let adminMovements: InventoryMovement[] = [
  { id: 'm1', productId: 'p1', sku: 'SKU-001', type: 'ADD', quantity: 20, before: 4, after: 24, reason: 'Initial Restock', user: 'System', date: new Date().toISOString() }
];

export const adminInventoryService = {
  async getInventory(): Promise<InventoryItem[]> {
    return new Promise(resolve => setTimeout(() => resolve(adminInventory), 400));
  },
  
  async getInventoryItem(productId: string): Promise<InventoryItem | null> {
    return new Promise(resolve => setTimeout(() => {
      resolve(adminInventory.find(i => i.productId === productId) || null);
    }, 300));
  },

  async adjustStock(productId: string, adjustment: number, reason: string, adminId: string = 'Admin'): Promise<InventoryItem> {
    return new Promise((resolve, reject) => setTimeout(() => {
      const itemIndex = adminInventory.findIndex(i => i.productId === productId);
      
      if (itemIndex === -1) {
        return reject(new Error('Inventory record not found'));
      }
      
      const item = adminInventory[itemIndex];
      const before = item.currentStock;
      const after = before + adjustment;
      
      if (after < 0) {
        return reject(new Error('Cannot adjust stock below 0'));
      }

      // Update item
      const updatedItem = {
        ...item,
        currentStock: after,
        availableStock: after - item.reservedStock,
        status: after === 0 ? 'OUT_OF_STOCK' : (after <= item.lowStockThreshold ? 'LOW_STOCK' : 'IN_STOCK') as any,
        lastUpdated: new Date().toISOString()
      };
      
      adminInventory[itemIndex] = updatedItem;

      // Log transaction
      const transaction: InventoryMovement = {
        id: `tx-${Date.now()}`,
        productId,
        sku: item.sku,
        type: adjustment > 0 ? 'ADD' : 'REMOVE',
        quantity: Math.abs(adjustment),
        before,
        after,
        reason,
        user: adminId,
        date: new Date().toISOString()
      };
      
      adminMovements.unshift(transaction); // Add to beginning for newest-first sorting
      
      resolve(updatedItem);
    }, 600));
  },

  async getMovements(productId?: string): Promise<InventoryMovement[]> {
    return new Promise(resolve => setTimeout(() => resolve(
      productId ? adminMovements.filter(m => m.productId === productId) : adminMovements
    ), 400));
  }
};
