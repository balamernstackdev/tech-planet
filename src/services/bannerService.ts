import apiClient from '../lib/apiClient';
import type { Banner, BannerPlacement, BannerStatus } from '../types/banner';

const POSITION_TO_PLACEMENT: Record<string, BannerPlacement> = {
  HOME_HERO: 'Homepage Hero',
  HOME_PROMO: 'Homepage Promotional',
  CATEGORY_TOP: 'Category Page',
  PRODUCT_LISTING: 'Product Listing',
  PRODUCT_DETAIL: 'Product Detail',
  OFFERS_PAGE: 'Offers Page',
};

const PLACEMENT_TO_POSITION: Record<BannerPlacement, string> = {
  'Homepage Hero': 'HOME_HERO',
  'Homepage Promotional': 'HOME_PROMO',
  'Category Page': 'CATEGORY_TOP',
  'Product Listing': 'PRODUCT_LISTING',
  'Product Detail': 'PRODUCT_DETAIL',
  'Offers Page': 'OFFERS_PAGE',
};

function deriveStatus(raw: any): BannerStatus {
  const now = Date.now();
  if (raw.endDate && new Date(raw.endDate).getTime() < now) {
    return 'EXPIRED';
  }
  if (!raw.isActive) {
    return 'PAUSED';
  }
  if (raw.startDate && new Date(raw.startDate).getTime() > now) {
    return 'SCHEDULED';
  }
  return 'ACTIVE';
}

function mapApiToBanner(raw: any): Banner {
  return {
    id: raw.id,
    name: raw.name || raw.title || 'Untitled Banner',
    eyebrow: raw.eyebrow || 'TECH PLANET',
    headline: raw.title || '',
    highlightTitle: raw.highlightTitle || '',
    subheadline: raw.subtitle || '',
    desktopImage: raw.image || '',
    mobileImage: raw.mobileImage || '',
    altText: raw.altText || raw.title || '',
    ctaText: raw.ctaText || 'Shop Now',
    ctaUrl: raw.link || '/products',
    badgeLabel: raw.badgeLabel || '',
    badgeValue: raw.badgeValue || '',
    badgeSubtext: raw.badgeSubtext || '',
    position: raw.position || 'HOME_HERO',
    placement: POSITION_TO_PLACEMENT[raw.position] || 'Homepage Hero',
    status: deriveStatus(raw),
    isActive: Boolean(raw.isActive),
    priority: raw.sortOrder ?? 1,
    targetType: 'All Customers',
    startAt: raw.startDate || undefined,
    endAt: raw.endDate || undefined,
    textAlign: 'Left',
    verticalAlign: 'Center',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function mapBannerToApi(data: Partial<Banner>) {
  const payload: Record<string, any> = {};

  if (data.name !== undefined) payload.name = data.name;
  if (data.eyebrow !== undefined) payload.eyebrow = data.eyebrow;
  if (data.headline !== undefined) payload.title = data.headline;
  if (data.highlightTitle !== undefined) payload.highlightTitle = data.highlightTitle;
  if (data.subheadline !== undefined) payload.subtitle = data.subheadline;
  if (data.desktopImage !== undefined) payload.image = data.desktopImage;
  if (data.mobileImage !== undefined) payload.mobileImage = data.mobileImage;
  if (data.altText !== undefined) payload.altText = data.altText;
  if (data.ctaText !== undefined) payload.ctaText = data.ctaText;
  if (data.ctaUrl !== undefined) payload.link = data.ctaUrl;
  if (data.badgeLabel !== undefined) payload.badgeLabel = data.badgeLabel;
  if (data.badgeValue !== undefined) payload.badgeValue = data.badgeValue;
  if (data.badgeSubtext !== undefined) payload.badgeSubtext = data.badgeSubtext;

  if (data.placement !== undefined) {
    payload.position = PLACEMENT_TO_POSITION[data.placement] || 'HOME_HERO';
  } else if (data.position !== undefined) {
    payload.position = data.position;
  }

  if (data.priority !== undefined) {
    payload.sortOrder = Number(data.priority) || 1;
  }

  if (data.startAt !== undefined) {
    payload.startDate = data.startAt || null;
  }
  if (data.endAt !== undefined) {
    payload.endDate = data.endAt || null;
  }

  if (data.isActive !== undefined) {
    payload.isActive = data.isActive;
  } else if (data.status !== undefined) {
    payload.isActive = data.status === 'ACTIVE' || data.status === 'SCHEDULED';
  }

  return payload;
}

export const bannerService = {
  async getBanners(params?: { position?: string; search?: string }): Promise<Banner[]> {
    const res = await apiClient.get('/admin/banners', { params });
    const list = res.data?.data || [];
    return list.map(mapApiToBanner);
  },

  async getBanner(id: string): Promise<Banner | undefined> {
    const res = await apiClient.get(`/admin/banners/${id}`);
    return res.data?.data ? mapApiToBanner(res.data.data) : undefined;
  },

  async createBanner(data: Partial<Banner>): Promise<Banner> {
    const payload = mapBannerToApi(data);
    if (!payload.title) {
      payload.title = data.name || 'Latest Tech for';
    }
    const res = await apiClient.post('/admin/banners', payload);
    return mapApiToBanner(res.data.data);
  },

  async updateBanner(id: string, data: Partial<Banner>): Promise<Banner> {
    const payload = mapBannerToApi(data);
    const res = await apiClient.patch(`/admin/banners/${id}`, payload);
    return mapApiToBanner(res.data.data);
  },

  async deleteBanner(id: string): Promise<void> {
    await apiClient.delete(`/admin/banners/${id}`);
  },

  async updateBannerStatus(id: string, status: BannerStatus): Promise<Banner> {
    const isActive = status === 'ACTIVE' || status === 'SCHEDULED';
    return this.updateBanner(id, { status, isActive });
  },

  async duplicateBanner(id: string): Promise<Banner> {
    const res = await apiClient.post(`/admin/banners/${id}/duplicate`);
    return mapApiToBanner(res.data.data);
  },

  async reorderBanners(orderedIds: string[]): Promise<void> {
    await apiClient.patch('/admin/banners/reorder', { orderedIds });
  },

  async uploadImage(file: File): Promise<string> {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(file);
    });

    const res = await apiClient.post('/admin/banners/upload', {
      filename: file.name,
      dataUrl,
    });
    return res.data.data.url;
  },
};
