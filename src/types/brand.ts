export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  banner?: string;
  description?: string;
  website?: string;
  status: 'ACTIVE' | 'INACTIVE';
  isFeatured?: boolean;
  displayOrder?: number;
  seoTitle?: string;
  seoDescription?: string;
  _count?: {
    products: number;
  };
  createdAt: string;
}
