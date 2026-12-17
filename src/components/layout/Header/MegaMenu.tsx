import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Cpu,
  Feather,
  Gamepad2,
  GraduationCap,
  HardDrive,
  Headphones,
  Home,
  Keyboard,
  Laptop,
  LayoutGrid,
  Monitor,
  Mouse,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { cn } from "../../../lib/utils";
import type { MegaMenuCategory } from "../../../services/categoryService";
import { resolveAssetUrl } from "../../../utils/assetUrl";

interface MegaMenuProps {
  onClose: () => void;
  categories: MegaMenuCategory[];
  isLoading?: boolean;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  laptops: Laptop,
  monitors: Monitor,
  keyboards: Keyboard,
  mice: Mouse,
  headsets: Headphones,
  storage: HardDrive,
  networking: Wifi,
  "laptop-bags": Briefcase,
  accessories: Cpu,
};

function getCategoryIcon(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] || Cpu;
}

function getSubcategoryIcon(slug: string, parentSlug: string): LucideIcon {
  if (slug.includes("gaming")) return Gamepad2;
  if (slug.includes("business") || slug.includes("office") || slug.includes("messenger"))
    return Briefcase;
  if (slug.includes("student")) return GraduationCap;
  if (slug.includes("everyday")) return Home;
  if (slug.includes("thin") || slug.includes("light") || slug.includes("sleeve"))
    return Feather;
  if (slug.includes("wireless") || slug.includes("wifi") || slug.includes("mesh"))
    return Wifi;
  if (slug.includes("ssd") || slug.includes("drive")) return HardDrive;
  return getCategoryIcon(parentSlug);
}

export function MegaMenu({ onClose, categories, isLoading = false }: MegaMenuProps) {
  const displayCategories = categories.slice(0, 8);
  const [activeId, setActiveId] = useState<string>(displayCategories[0]?.id || "");
  const [hiddenLogos, setHiddenLogos] = useState<Record<string, boolean>>({});
  const [promoImgFailed, setPromoImgFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (
      displayCategories.length > 0 &&
      !displayCategories.some((c) => c.id === activeId)
    ) {
      setActiveId(displayCategories[0].id);
    }
  }, [displayCategories, activeId]);

  const activeCategory =
    displayCategories.find((c) => c.id === activeId) || displayCategories[0];

  if (isLoading && displayCategories.length === 0) {
    return (
      <div
        role="menu"
        aria-label="Categories menu"
        className="absolute top-full left-1/2 -translate-x-1/2 w-[96vw] max-w-[1440px] pt-2 z-50"
      >
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.2)] p-6">
          <div className="grid grid-cols-4 gap-6 animate-pulse">
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-9 bg-slate-100 rounded-lg" />
              ))}
            </div>
            <div className="space-y-3">
              <div className="h-8 bg-blue-50 rounded-lg" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-7 bg-slate-100 rounded" />
              ))}
            </div>
            <div className="space-y-3">
              <div className="h-8 bg-blue-50 rounded-lg" />
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-7 bg-slate-100 rounded" />
              ))}
            </div>
            <div className="h-64 bg-blue-50 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!activeCategory) return null;

  const promoImageSrc = promoImgFailed[activeCategory.id]
    ? `/images/categories/${activeCategory.slug}.jpg`
    : resolveAssetUrl(activeCategory.promo?.image || activeCategory.imageUrl || "");

  return (
    <div
      role="menu"
      aria-label="Categories mega menu"
      className="absolute top-full left-1/2 -translate-x-1/2 w-[96vw] max-w-[1440px] pt-2 z-50 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-1 motion-safe:duration-150"
    >
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.2)] overflow-hidden flex">
        {/* SECTION 1 — CATEGORY SIDEBAR (LEFT) */}
        <div className="w-[190px] lg:w-[235px] shrink-0 bg-slate-50/70 border-r border-slate-100 p-3 flex flex-col justify-between">
          <ul className="space-y-0.5" role="tablist" aria-label="Main categories">
            {displayCategories.map((cat) => {
              const Icon = getCategoryIcon(cat.slug);
              const isSelected = cat.id === activeCategory.id;
              return (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.slug}`}
                    role="menuitem"
                    onMouseEnter={() => setActiveId(cat.id)}
                    onFocus={() => setActiveId(cat.id)}
                    onClick={onClose}
                    className={cn(
                      "group flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] lg:text-sm transition-colors duration-150",
                      isSelected
                        ? "bg-blue-50 text-[#1D4ED8] font-semibold shadow-[inset_0_0_0_1px_rgba(29,78,216,0.12)]"
                        : "text-[#0B1E3B] font-medium hover:bg-slate-100/80 hover:text-[#1D4ED8]"
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={cn(
                          "w-4 h-4 shrink-0 transition-colors",
                          isSelected
                            ? "text-[#1D4ED8]"
                            : "text-slate-500 group-hover:text-[#1D4ED8]"
                        )}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <ChevronRight
                      className={cn(
                        "w-4 h-4 shrink-0 transition-transform duration-150",
                        isSelected
                          ? "text-[#1D4ED8] translate-x-0.5"
                          : "text-slate-400 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5"
                      )}
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Bottom View All Categories link */}
          <div className="mt-3 pt-2.5 border-t border-slate-200/80">
            <Link
              to="/products"
              role="menuitem"
              onClick={onClose}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium text-[#0B1E3B] hover:bg-blue-50 hover:text-[#1D4ED8] transition-colors"
            >
              <LayoutGrid className="w-4 h-4 text-[#1D4ED8] shrink-0" aria-hidden="true" />
              <span>
                <strong className="font-bold">View All</strong> Categories
              </span>
            </Link>
          </div>
        </div>

        {/* CENTER CONTENT — HEADER + SECTION 2 (SHOP BY USE) + SECTION 3 (SHOP BY BRAND) */}
        <div className="flex-1 min-w-0 p-5 lg:p-6 flex flex-col justify-between">
          <div>
            {/* Active Category Title & Subtitle */}
            <div className="mb-4">
              <div className="flex items-center justify-between gap-2">
                <Link
                  to={`/category/${activeCategory.slug}`}
                  onClick={onClose}
                  className="text-lg lg:text-xl font-bold text-[#0B1E3B] hover:text-[#1D4ED8] transition-colors"
                >
                  {activeCategory.name}
                </Link>
                <Link
                  to={`/category/${activeCategory.slug}`}
                  onClick={onClose}
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline inline-flex items-center gap-1"
                >
                  View all {activeCategory.name}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
              {activeCategory.description && (
                <p className="text-xs lg:text-[13px] text-slate-500 mt-0.5 line-clamp-1">
                  {activeCategory.description}
                </p>
              )}
            </div>

            {/* Two Middle Columns */}
            <div className="grid grid-cols-2 gap-4 lg:gap-7">
              {/* SECTION 2 — SHOP BY USE */}
              <div className="min-w-0">
                <h3 className="bg-blue-50/90 text-[#1D4ED8] text-xs font-bold tracking-wide px-3 py-2 rounded-lg mb-1.5">
                  Shop by Use
                </h3>

                {activeCategory.children && activeCategory.children.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {activeCategory.children.slice(0, 6).map((sub) => {
                      const SubIcon = getSubcategoryIcon(sub.slug, activeCategory.slug);
                      return (
                        <li key={sub.id}>
                          <Link
                            to={`/category/${sub.slug}`}
                            role="menuitem"
                            onClick={onClose}
                            className="group flex items-center justify-between py-2.5 px-2 rounded-lg text-[13.5px] font-medium text-[#0B1E3B] hover:bg-blue-50/50 hover:text-[#1D4ED8] transition-colors"
                          >
                            <span className="flex items-center gap-2.5 min-w-0">
                              <SubIcon
                                className="w-4 h-4 text-slate-600 group-hover:text-[#1D4ED8] shrink-0 transition-colors"
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                              <span className="truncate">{sub.name}</span>
                            </span>
                            <ChevronRight
                              className="w-4 h-4 text-slate-400 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all shrink-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="py-4 px-2">
                    <Link
                      to={`/category/${activeCategory.slug}`}
                      role="menuitem"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline"
                    >
                      Explore all {activeCategory.name}
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>

              {/* SECTION 3 — SHOP BY BRAND */}
              <div className="min-w-0">
                <h3 className="bg-blue-50/90 text-[#1D4ED8] text-xs font-bold tracking-wide px-3 py-2 rounded-lg mb-1.5">
                  Shop by Brand
                </h3>

                {activeCategory.brands && activeCategory.brands.length > 0 ? (
                  <ul className="divide-y divide-slate-100">
                    {activeCategory.brands.slice(0, 6).map((brand) => {
                      const hasValidLogo = Boolean(brand.logo) && !hiddenLogos[brand.id];
                      return (
                        <li key={brand.id}>
                          <Link
                            to={`/products?brand=${brand.slug}`}
                            role="menuitem"
                            onClick={onClose}
                            className="group flex items-center justify-between py-2.5 px-2 rounded-lg text-[13.5px] font-medium text-[#0B1E3B] hover:bg-blue-50/50 hover:text-[#1D4ED8] transition-colors"
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              {hasValidLogo && (
                                <span className="w-9 h-5 flex items-center justify-center shrink-0">
                                  <img
                                    src={resolveAssetUrl(brand.logo!)}
                                    alt=""
                                    loading="lazy"
                                    className="max-w-full max-h-full object-contain"
                                    onError={() =>
                                      setHiddenLogos((prev) => ({
                                        ...prev,
                                        [brand.id]: true,
                                      }))
                                    }
                                  />
                                </span>
                              )}
                              <span className="truncate">{brand.name}</span>
                            </span>
                            <ChevronRight
                              className="w-4 h-4 text-slate-400 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all shrink-0"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="py-4 px-2">
                    <Link
                      to="/brands"
                      role="menuitem"
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D4ED8] hover:underline"
                    >
                      Browse all brands
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4 — PROMOTIONAL CARD (RIGHT) */}
        <div className="hidden md:flex w-[215px] lg:w-[275px] xl:w-[300px] shrink-0 p-4 lg:p-5 pl-0">
          <div className="relative w-full rounded-2xl bg-gradient-to-br from-[#e7f1ff] via-[#f0f7ff] to-[#d5e7ff] border border-blue-200/70 p-4 lg:p-5 flex flex-col justify-between overflow-hidden shadow-sm">
            {/* Floating Yellow Circular Discount Badge */}
            {activeCategory.promo?.badgeValue && (
              <div
                className="absolute top-3 right-3 w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-gradient-to-br from-[#fde047] via-[#facc15] to-[#f59e0b] text-[#0B1E3B] shadow-md flex flex-col items-center justify-center text-center select-none pointer-events-none z-10"
                aria-label={`${activeCategory.promo.badgeLabel} ${activeCategory.promo.badgeValue} ${activeCategory.promo.badgeSubtext}`}
              >
                <span className="text-[9px] font-extrabold uppercase leading-none">
                  {activeCategory.promo.badgeLabel || "Up to"}
                </span>
                <span className="text-base lg:text-lg font-black leading-tight">
                  {activeCategory.promo.badgeValue}
                </span>
                <span className="text-[9px] font-extrabold uppercase leading-none">
                  {activeCategory.promo.badgeSubtext || "OFF"}
                </span>
              </div>
            )}

            {/* Promo Title & Subtitle */}
            <div className="pr-14 lg:pr-16">
              <h4 className="text-base lg:text-lg font-extrabold text-[#0B1E3B] leading-tight">
                {activeCategory.promo?.title || `Latest ${activeCategory.name}`}
              </h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
                {activeCategory.promo?.subtitle ||
                  `Powerful performance for work, play and more.`}
              </p>
            </div>

            {/* Product / Category Visual */}
            <div className="my-3.5 rounded-xl overflow-hidden bg-white/75 border border-white/80 shadow-sm aspect-[16/10] flex items-center justify-center">
              {promoImageSrc && (
                <img
                  src={promoImageSrc}
                  alt={activeCategory.promo?.title || activeCategory.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
                  onError={() =>
                    setPromoImgFailed((prev) => ({
                      ...prev,
                      [activeCategory.id]: true,
                    }))
                  }
                />
              )}
            </div>

            {/* Blue Pill CTA Button */}
            <Link
              to={activeCategory.promo?.ctaUrl || `/category/${activeCategory.slug}`}
              role="menuitem"
              onClick={onClose}
              className="group w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs lg:text-[13px] font-bold py-2.5 px-4 shadow-[0_8px_18px_-6px_rgba(29,78,216,0.6)] transition-all duration-150"
            >
              <span>{activeCategory.promo?.ctaText || `Shop ${activeCategory.name}`}</span>
              <ArrowRight
                className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
