import type { HeroSlide } from './hero.types';

export const fallbackHeroSlides: HeroSlide[] = [
  {
    id: 'default-hero-1',
    image: '/uploads/banners/hero-banner-1.jpg',
    mobileImage: '/uploads/banners/hero-banner-1.jpg',
    alt: 'Laptop, monitor, mechanical keyboard, mouse, headphones, smart speaker and tablet on studio pedestals',
    eyebrow: 'TECH PLANET',
    headline: 'Modern Tech for',
    highlightTitle: 'Every Workspace',
    description:
      'Laptops, monitors, mechanical keyboards, wireless mice, headphones, smart speakers and tablets.',
    ctaText: 'Shop Now',
    ctaUrl: '/products',
    badge: { label: 'UP TO', value: '40%', subtext: 'OFF' },
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'default-hero-2',
    image: '/uploads/banners/hero-banner-2.jpg',
    mobileImage: '/uploads/banners/hero-banner-2.jpg',
    alt: 'Laptop, gaming monitor, headset, controller, RGB keyboard and mouse on neon-lit pedestals',
    eyebrow: 'TECH PLANET',
    headline: 'Latest Tech for',
    highlightTitle: 'Work, Play & More',
    description:
      'Explore laptops, gaming gear, accessories and the latest technology from top brands at great prices.',
    ctaText: 'Shop Gaming',
    ctaUrl: '/category/laptops',
    badge: { label: 'UP TO', value: '35%', subtext: 'OFF' },
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'default-hero-3',
    image: '/uploads/banners/hero-banner-3.jpg',
    mobileImage: '/uploads/banners/hero-banner-3.jpg',
    alt: 'Smartphone, tablet, camera, smartwatch, earbuds and Bluetooth speaker on neon-lit pedestals',
    eyebrow: 'TECH PLANET',
    headline: 'Smart Devices &',
    highlightTitle: 'Premium Audio',
    description:
      'Discover smartphones, tablets, cameras, smartwatches, earbuds and wireless speakers.',
    ctaText: 'Explore Deals',
    ctaUrl: '/deals',
    badge: { label: 'UP TO', value: '30%', subtext: 'OFF' },
    sortOrder: 3,
    isActive: true,
  },
];
