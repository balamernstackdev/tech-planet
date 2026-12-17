export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'HIDDEN';

export interface Review {
  id: string;
  productId: string;
  userId: string;
  orderItemId: string;
  rating: number;
  title?: string;
  comment?: string;
  status: ReviewStatus;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  product?: {
    id: string;
    name: string;
    sku: string;
    slug?: string;
    images?: { url: string }[];
  };
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
  distribution: {
    [key: string]: number; // '1': 10, '2': 5, etc.
  };
}

export interface ReviewFilters {
  page?: number;
  limit?: number;
  sort?: 'newest' | 'oldest' | 'highest' | 'lowest' | 'relevant';
  status?: ReviewStatus;
}
