export type BannerStatus = 'ACTIVE' | 'SCHEDULED' | 'DRAFT' | 'EXPIRED' | 'PAUSED';
export type BannerPlacement =
  | 'Homepage Hero'
  | 'Homepage Promotional'
  | 'Category Page'
  | 'Product Listing'
  | 'Product Detail'
  | 'Offers Page';
export type BannerTargeting =
  | 'All Customers'
  | 'New Customers'
  | 'Returning Customers'
  | 'Customer Segment'
  | 'Category'
  | 'Brand'
  | 'Product';

export interface BannerAnalytics {
  views: number;
  clicks: number;
  ctr: number;
  orders: number;
  revenue?: number;
  conversionRate?: number;
}

export interface Banner {
  id: string;
  name: string;
  eyebrow?: string;
  description?: string;
  desktopImage: string;
  mobileImage?: string;
  altText?: string;
  placement: BannerPlacement;
  position?: string;
  status: BannerStatus;
  isActive: boolean;
  priority: number;
  campaignId?: string;
  promotionId?: string;
  targetType: BannerTargeting;
  targetId?: string;
  startAt?: string;
  endAt?: string;
  timezone?: string;
  headline?: string;
  highlightTitle?: string;
  subheadline?: string;
  ctaText?: string;
  ctaUrl?: string;
  badgeLabel?: string;
  badgeValue?: string;
  badgeSubtext?: string;
  textAlign?: 'Left' | 'Center' | 'Right';
  verticalAlign?: 'Top' | 'Center' | 'Bottom';
  imageContainsText?: boolean;
  createdBy?: string;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
  analytics?: BannerAnalytics;
}
