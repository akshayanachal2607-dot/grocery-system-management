export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number;
  weight: string;
  image: string;
  barcode: string;
  stock: number;
  minThreshold: number; // Trigger alerts below this stock level
  rating: number;
  description: string;
}

export interface ActivityLog {
  id: string;
  type: 'sale' | 'restock' | 'add' | 'scan_success' | 'alert_triggered';
  productId?: string;
  productName: string;
  quantity?: number;
  timestamp: string;
  details: string;
}

export interface InventoryAlert {
  id: string;
  productId: string;
  productName: string;
  category: string;
  currentStock: number;
  minThreshold: number;
  severity: 'low' | 'out_of_stock';
  timestamp: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
  iconName: string;
  bannerImage: string;
  color: string;
}
