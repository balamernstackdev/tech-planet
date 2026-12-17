export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductSpecificationGroup {
  title: string;
  specifications: ProductSpecification[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  price: number;
  mrp: number;
  stock: number;
  attributes: Record<string, string>;
  images: string[];
}

export interface ProductBadge {
  type: 'best-seller' | 'new' | 'sale' | 'limited-stock';
  label: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brand: string;
  image: string; // Keep for backward compatibility/primary thumb
  images: string[];
  rating: number;
  reviews: number;
  reviewCount: number; // to align with prompt
  price: number;
  mrp: number;
  discount: number;
  isTrending: boolean;
  isBestSeller: boolean;
  category: string;
  
  description: string;
  shortDescription: string;
  highlights: string[];
  specifications: ProductSpecificationGroup[];
  variants: ProductVariant[];
  stock: number;
  sku: string;
  badges?: ProductBadge[];
  
  // Flattened for easy filtering on listing page
  processor?: string;
  ram?: string;
  storage?: string;
  gpu?: string;
  displaySize?: string;
  refreshRate?: string;
  inStock: boolean;
  faq?: { question: string; answer: string }[];
  status?: string;
  offers?: any[];
  questions?: any[];
  relatedProducts?: any[];
}

export interface ProductFilters {
  brands: string[];
  categories: string[];
  processors: string[];
  ram: string[];
  storage: string[];
  gpu: string[];
  displaySizes: string[];
  refreshRates: string[];
  ratings: number[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
}

export type SortOption = 
  | 'recommended'
  | 'newest'
  | 'best-selling'
  | 'highest-rated'
  | 'price-low'
  | 'price-high'
  | 'discount-high';
