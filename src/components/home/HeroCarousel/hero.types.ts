export interface HeroCTA {
  label: string;
  href: string;
  variant: 'primary' | 'secondary';
}

export interface HeroPromoBadge {
  label?: string | null;
  value?: string | null;
  subtext?: string | null;
}

export interface HeroSlide {
  id: string;
  image: string;
  mobileImage?: string | null;
  alt: string;
  eyebrow?: string | null;
  headline: string;
  highlightTitle?: string | null;
  description?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  badge?: HeroPromoBadge | null;
  sortOrder?: number;
  startDate?: string | null;
  endDate?: string | null;
  isActive?: boolean;
}
