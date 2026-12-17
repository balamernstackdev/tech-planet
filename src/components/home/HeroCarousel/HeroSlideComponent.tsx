import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { HeroSlide } from './hero.types';
import { resolveAssetUrl } from '../../../utils/assetUrl';

interface HeroSlideComponentProps {
  slide: HeroSlide;
  isActive: boolean;
  isFirst: boolean;
}

function getLocalWebpUrl(resolvedUrl: string): string | null {
  if (!resolvedUrl) return null;
  if (/\/uploads\/banners\/hero-(slide|banner)-\d+(-(desktop|mobile))?\.jpg$/i.test(resolvedUrl)) {
    return resolvedUrl.replace(/\.jpg$/i, '.webp');
  }
  return null;
}

export const HeroSlideComponent = memo(function HeroSlideComponent({
  slide,
  isActive,
  isFirst,
}: HeroSlideComponentProps) {
  const desktopSrc = resolveAssetUrl(slide.image);
  const hasDedicatedMobileImage = Boolean(
    slide.mobileImage && slide.mobileImage.trim() !== '' && slide.mobileImage !== slide.image
  );
  const mobileSrc = hasDedicatedMobileImage ? resolveAssetUrl(slide.mobileImage) : '';
  const desktopWebp = getLocalWebpUrl(desktopSrc);
  const mobileWebp = mobileSrc ? getLocalWebpUrl(mobileSrc) : null;

  const href = slide.ctaUrl?.trim() || '/products';
  const isExternalLink = /^https?:\/\//i.test(href);
  const altText =
    slide.alt ||
    `${slide.headline || ''} ${slide.highlightTitle || ''}`.trim() ||
    'Tech Planet Banner';

  const bannerPicture = (
    <picture className="block w-full h-full">
      {mobileWebp && (
        <source media="(max-width: 767px)" srcSet={mobileWebp} type="image/webp" />
      )}
      {mobileSrc && <source media="(max-width: 767px)" srcSet={mobileSrc} />}
      {desktopWebp && <source srcSet={desktopWebp} type="image/webp" />}
      <img
        src={desktopSrc}
        alt={altText}
        width={1920}
        height={600}
        loading={isFirst ? 'eager' : 'lazy'}
        fetchPriority={isFirst ? 'high' : 'low'}
        decoding="async"
        className="w-full h-full object-cover object-center block"
      />
    </picture>
  );

  const aspectClasses = hasDedicatedMobileImage
    ? 'aspect-[4/3] sm:aspect-[16/7] md:aspect-[16/5]'
    : 'aspect-[16/5]';

  return (
    <div
      className={`w-full ${aspectClasses} max-h-[600px] overflow-hidden bg-[#07132f] transition-opacity duration-500 ease-out motion-reduce:transition-none ${
        isActive
          ? 'relative opacity-100 z-10'
          : 'absolute inset-0 opacity-0 z-0 pointer-events-none select-none'
      }`}
      aria-hidden={!isActive}
    >
      {isExternalLink ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={altText}
          tabIndex={isActive ? 0 : -1}
          className="block w-full h-full focus:outline-none"
        >
          {bannerPicture}
        </a>
      ) : (
        <Link
          to={href}
          aria-label={altText}
          tabIndex={isActive ? 0 : -1}
          className="block w-full h-full focus:outline-none"
        >
          {bannerPicture}
        </Link>
      )}
    </div>
  );
});
