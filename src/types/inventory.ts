export interface InventoryItem {
  productId: string;
  sku: string;
  productName: string;
  currentStock: number;
  reservedStock: number;
  availableStock: number;
  lowStockThreshold: number;
  status: 'IN_STOCK' | 'LOW_STOCK' | 'OUT_OF_STOCK';
  lastUpdated: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  sku: string;
  type: 'ADD' | 'REMOVE' | 'SET';
  quantity: number;
  before: number;
  after: number;
  reason: string;
  notes?: string;
  user: string;
  date: string;
}
