export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string;
  description?: string;
  image?: string;
  status: 'ACTIVE' | 'INACTIVE';
  productCount: number;
  createdAt: string;
  sortOrder?: number;
  isFeatured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
}
